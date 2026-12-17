import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

function isDedupEligibleMaterial(mat) {
  return (
    mat.isMeshStandardMaterial &&
    !mat.isMeshPhysicalMaterial &&
    !mat.map &&
    !mat.normalMap &&
    !mat.roughnessMap &&
    !mat.bumpMap &&
    !mat.emissiveMap &&
    !mat.alphaMap &&
    !mat.aoMap &&
    !mat.metalnessMap &&
    !mat.envMap &&
    mat.emissiveIntensity === 0 &&
    mat.emissive.getHex() === 0
  );
}

function materialDedupKey(mat) {
  return [
    mat.color.getHexString(),
    mat.roughness.toFixed(3),
    mat.metalness.toFixed(3),
    mat.transparent ? 1 : 0,
    mat.opacity.toFixed(3),
    mat.side,
    mat.alphaTest.toFixed(3),
    mat.depthWrite ? 1 : 0,
  ].join('|');
}

function normalizeGeometryForMerge(mesh, invRoot, relMatrix) {
  const srcGeom = mesh.geometry;
  const g = srcGeom.index ? srcGeom.toNonIndexed() : srcGeom.clone();

  for (const attrName of Object.keys(g.attributes)) {
    if (attrName !== 'position' && attrName !== 'normal' && attrName !== 'uv') {
      g.deleteAttribute(attrName);
    }
  }
  g.clearGroups();

  relMatrix.copy(invRoot).multiply(mesh.matrixWorld);
  g.applyMatrix4(relMatrix);

  if (!g.attributes.normal) {
    g.computeVertexNormals();
  }
  if (!g.attributes.uv && g.attributes.position) {
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  }
  return g;
}

/**
 * Deduplicates plain static PBR materials and merges static meshes by material
 * and shadow flags inside `root` without touching protected or dynamic subtrees.
 */
export function optimizeStaticGroup(root, protectedMeshes = new Set(), { skipSubtree = null } = {}) {
  if (!root) return { beforeMeshes: 0, afterMeshes: 0, mergedGroups: 0 };

  root.updateMatrixWorld(true);
  const invRoot = root.matrixWorld.clone().invert();
  const relMatrix = new THREE.Matrix4();

  const staticMeshes = [];
  let beforeMeshes = 0;

  function collect(obj) {
    if (obj === skipSubtree) return;
    if (obj.userData?.dynamic === true) return;

    if (obj.isMesh) {
      beforeMeshes += 1;
      const mat = obj.material;
      if (
        !protectedMeshes.has(obj) &&
        obj.visible &&
        obj.geometry &&
        mat &&
        !Array.isArray(mat) &&
        !obj.isInstancedMesh &&
        !obj.isSkinnedMesh &&
        obj.onBeforeRender === THREE.Object3D.prototype.onBeforeRender &&
        !(mat.transparent && mat.opacity === 0) &&
        obj.matrixWorld.determinant() >= 0
      ) {
        staticMeshes.push(obj);
      }
    }

    for (const child of obj.children) {
      collect(child);
    }
  }

  collect(root);

  const dedupedMaterials = new Map();
  const buckets = new Map();

  for (const mesh of staticMeshes) {
    let mat = mesh.material;
    if (isDedupEligibleMaterial(mat)) {
      const mKey = materialDedupKey(mat);
      const existing = dedupedMaterials.get(mKey);
      if (existing) {
        mat = existing;
        mesh.material = existing;
      } else {
        dedupedMaterials.set(mKey, mat);
      }
    }

    const bKey = `${mat.uuid}|${mesh.castShadow ? 1 : 0}|${mesh.receiveShadow ? 1 : 0}|${mesh.renderOrder}`;
    let bucket = buckets.get(bKey);
    if (!bucket) {
      bucket = { mat, castShadow: mesh.castShadow, receiveShadow: mesh.receiveShadow, renderOrder: mesh.renderOrder, meshes: [] };
      buckets.set(bKey, bucket);
    }
    bucket.meshes.push(mesh);
  }

  const remainingGeomUsers = new Set();
  root.traverse((obj) => {
    if (obj.isMesh && obj.geometry && obj.userData?.dynamic === true) {
      remainingGeomUsers.add(obj.geometry);
    }
  });
  for (const mesh of protectedMeshes) {
    if (mesh?.geometry) remainingGeomUsers.add(mesh.geometry);
  }

  let mergedGroups = 0;
  let removedCount = 0;
  const geomsToDispose = new Set();

  for (const bucket of buckets.values()) {
    if (bucket.meshes.length < 2) {
      for (const m of bucket.meshes) {
        if (m.geometry) remainingGeomUsers.add(m.geometry);
      }
      continue;
    }

    const geos = [];
    let valid = true;
    for (const mesh of bucket.meshes) {
      const norm = normalizeGeometryForMerge(mesh, invRoot, relMatrix);
      if (!norm?.attributes?.position) {
        norm?.dispose();
        valid = false;
        break;
      }
      geos.push(norm);
    }

    if (!valid || geos.length < 2) {
      for (const g of geos) g.dispose();
      for (const m of bucket.meshes) {
        if (m.geometry) remainingGeomUsers.add(m.geometry);
      }
      continue;
    }

    const merged = mergeGeometries(geos, false);
    for (const g of geos) g.dispose();

    if (!merged) {
      for (const m of bucket.meshes) {
        if (m.geometry) remainingGeomUsers.add(m.geometry);
      }
      continue;
    }

    merged.computeBoundingSphere();
    merged.computeBoundingBox();

    const batchMesh = new THREE.Mesh(merged, bucket.mat);
    batchMesh.castShadow = bucket.castShadow;
    batchMesh.receiveShadow = bucket.receiveShadow;
    batchMesh.renderOrder = bucket.renderOrder;
    batchMesh.frustumCulled = true;
    root.add(batchMesh);

    for (const mesh of bucket.meshes) {
      if (mesh.geometry) geomsToDispose.add(mesh.geometry);
      mesh.parent?.remove(mesh);
      removedCount += 1;
    }
    mergedGroups += 1;
  }

  // Also ensure any other un-collected meshes in root protect their geometry
  root.traverse((obj) => {
    if (obj.isMesh && obj.geometry && !geomsToDispose.has(obj.geometry)) {
      remainingGeomUsers.add(obj.geometry);
    }
  });
  for (const geom of geomsToDispose) {
    if (!remainingGeomUsers.has(geom)) {
      geom.dispose();
    }
  }

  const afterMeshes = beforeMeshes - removedCount + mergedGroups;
  return { beforeMeshes, afterMeshes, mergedGroups };
}
