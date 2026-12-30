import { db, firebaseReady } from './firebase';
import { collection, doc, setDoc, updateDoc, getDocs, getDoc, writeBatch, onSnapshot, deleteField } from 'firebase/firestore';
import { Asset, User } from './types';

// Firestore rejects `undefined` values. Bulk imports intentionally leave
// several optional fields empty, so sanitize nested records before every write
// instead of failing the entire batch.
const removeUndefined = (value: any): any => {
  if (Array.isArray(value)) return value.map(removeUndefined);
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    return Object.fromEntries(
      Object.entries(value)
        .filter(([, nestedValue]) => nestedValue !== undefined)
        .map(([key, nestedValue]) => [key, removeUndefined(nestedValue)])
    );
  }
  return value;
};

export const saveAssetToFirebase = async (asset: Asset) => {
  await firebaseReady;
  const assetRef = doc(db, 'assets', asset.id);
  await setDoc(assetRef, removeUndefined(asset));
};

export const deleteAssetFromFirebase = async (assetId: string) => {
  await firebaseReady;
  const assetRef = doc(db, 'assets', assetId);
  await setDoc(assetRef, { _deleted: true }, { merge: true }); // Soft delete
};

export const deleteAssetsFromFirebase = async (assetIds: string[]) => {
  await firebaseReady;
  // Firestore batch limit is 500 operations. We need to chunk it.
  const chunkSize = 400;
  for (let i = 0; i < assetIds.length; i += chunkSize) {
    const chunk = assetIds.slice(i, i + chunkSize);
    const batch = writeBatch(db);
    chunk.forEach((assetId) => {
      const assetRef = doc(db, 'assets', assetId);
      batch.set(assetRef, { _deleted: true }, { merge: true });
    });
    await batch.commit();
  }
};

export const syncAllAssetsToFirebase = async (assets: Asset[]) => {
  await firebaseReady;
  // Firestore membatasi satu write batch hingga 500 operasi. Gunakan ukuran
  // 400 agar upload/import besar tetap tersimpan seluruhnya tanpa gagal diam-diam.
  const chunkSize = 400;
  for (let i = 0; i < assets.length; i += chunkSize) {
    const chunk = assets.slice(i, i + chunkSize);
    const batch = writeBatch(db);
    chunk.forEach((asset) => {
      const assetRef = doc(db, 'assets', asset.id);
      batch.set(assetRef, removeUndefined(asset));
    });
    await batch.commit();
  }
};

export const getAllAssetsFromFirebase = async (): Promise<Asset[]> => {
  await firebaseReady;
  const querySnapshot = await getDocs(collection(db, 'assets'));
  const assets: Asset[] = [];
  querySnapshot.forEach((doc) => {
    const data = doc.data() as Asset;
    if (!(data as any)._deleted) {
      assets.push(data);
    }
  });
  return assets;
};

export const saveUserToFirebase = async (user: User) => {
  await firebaseReady;
  const userRef = doc(db, 'users', user.id);
  await setDoc(userRef, user);
};

export const deleteUserFromFirebase = async (userId: string) => {
  await firebaseReady;
  const userRef = doc(db, 'users', userId);
  await setDoc(userRef, { _deleted: true }, { merge: true });
};

export const syncAllUsersToFirebase = async (users: User[]) => {
  await firebaseReady;
  const batch = writeBatch(db);
  users.forEach((user) => {
    const userRef = doc(db, 'users', user.id);
    batch.set(userRef, removeUndefined(user));
  });
  await batch.commit();
};

export const getAllUsersFromFirebase = async (): Promise<User[]> => {
  await firebaseReady;
  const querySnapshot = await getDocs(collection(db, 'users'));
  const users: User[] = [];
  querySnapshot.forEach((doc) => {
    const data = doc.data() as User;
    if (!(data as any)._deleted) {
      users.push(data);
    }
  });
  return users;
};

export const syncMasterDataToFirebase = async (data: Record<string, any>) => {
  await firebaseReady;
  const docRef = doc(db, 'settings', 'masterData');
  try {
    await updateDoc(docRef, data);
  } catch (err: any) {
    if (err.code === 'not-found') {
      await setDoc(docRef, data, { merge: true });
    } else {
      throw err;
    }
  }
};


export const updateMasterDataAtomic = async (
  mapName: string, 
  addedOrUpdated: Record<string, string>, 
  deletedCodes: string[]
) => {
  await firebaseReady;
  const docRef = doc(db, 'settings', 'masterData');
  const payload: Record<string, any> = {};
  
  for (const [code, name] of Object.entries(addedOrUpdated)) {
    payload[`${mapName}.${code}`] = name;
  }
  for (const code of deletedCodes) {
    payload[`${mapName}.${code}`] = deleteField();
  }
  
  if (Object.keys(payload).length > 0) {
    try {
      await updateDoc(docRef, payload);
    } catch (err: any) {
      // Handled by init
    }
  }
};

export const getMasterDataFromFirebase = async (): Promise<Record<string, any> | null> => {
  await firebaseReady;
  const docRef = doc(db, 'settings', 'masterData');
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data();
  }
  return null;
};


export const subscribeToAssets = (callback: (assets: Asset[]) => void) => {
  const q = collection(db, 'assets');
  let unsubscribe = () => {};
  firebaseReady.then(() => {
    unsubscribe = onSnapshot(q, (querySnapshot) => {
    const assets: Asset[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data() as Asset;
      if (!(data as any)._deleted) {
        assets.push(data);
      }
    });
      callback(assets);
    });
  }).catch((error) => console.error('Gagal mengaktifkan listener aset:', error));
  return () => unsubscribe();
};

export const subscribeToUsers = (callback: (users: User[]) => void) => {
  const q = collection(db, 'users');
  let unsubscribe = () => {};
  firebaseReady.then(() => {
    unsubscribe = onSnapshot(q, (querySnapshot) => {
    const users: User[] = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data() as User;
      if (!(data as any)._deleted) {
        users.push(data);
      }
    });
      callback(users);
    });
  }).catch((error) => console.error('Gagal mengaktifkan listener pengguna:', error));
  return () => unsubscribe();
};

export const subscribeToMasterData = (callback: (data: Record<string, any> | null) => void) => {
  const docRef = doc(db, 'settings', 'masterData');
  let unsubscribe = () => {};
  firebaseReady.then(() => {
    unsubscribe = onSnapshot(docRef, (docSnap) => {
    if (docSnap.exists()) {
      callback(docSnap.data());
    } else {
      callback(null);
    }
    });
  }).catch((error) => console.error('Gagal mengaktifkan listener master data:', error));
  return () => unsubscribe();
};
