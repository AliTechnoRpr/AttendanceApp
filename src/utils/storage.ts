import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
  IS_LOGGED_IN: '@attendance:isLoggedIn',
  USER_MOBILE: '@attendance:userMobile',
  USER_NAME: '@attendance:userName',
  USER_ROLE: '@attendance:userRole',
};

interface UserData {
  mobile: string | null;
  name: string | null;
  role: string | null;
}

export const saveUserSession = async (mobile: string, name: string, role: string): Promise<boolean> => {
  try {
    // New API - use setItem for each key
    await AsyncStorage.setItem(STORAGE_KEYS.IS_LOGGED_IN, 'true');
    await AsyncStorage.setItem(STORAGE_KEYS.USER_MOBILE, mobile);
    await AsyncStorage.setItem(STORAGE_KEYS.USER_NAME, name);
    await AsyncStorage.setItem(STORAGE_KEYS.USER_ROLE, role);
    return true;
  } catch (error) {
    console.error('Save session error:', error);
    return false;
  }
};

export const checkLoginStatus = async (): Promise<{ isLoggedIn: boolean; userData: UserData | null }> => {
  try {
    const isLoggedIn = await AsyncStorage.getItem(STORAGE_KEYS.IS_LOGGED_IN);
    if (isLoggedIn === 'true') {
      const mobile = await AsyncStorage.getItem(STORAGE_KEYS.USER_MOBILE);
      const name = await AsyncStorage.getItem(STORAGE_KEYS.USER_NAME);
      const role = await AsyncStorage.getItem(STORAGE_KEYS.USER_ROLE);
      return {
        isLoggedIn: true,
        userData: { mobile, name, role },
      };
    }
    return { isLoggedIn: false, userData: null };
  } catch (error) {
    console.error('Check login error:', error);
    return { isLoggedIn: false, userData: null };
  }
};

export const logoutUser = async (): Promise<boolean> => {
  try {
    // New API - use multiRemove is not available, use removeItem for each
    await AsyncStorage.removeItem(STORAGE_KEYS.IS_LOGGED_IN);
    await AsyncStorage.removeItem(STORAGE_KEYS.USER_MOBILE);
    await AsyncStorage.removeItem(STORAGE_KEYS.USER_NAME);
    await AsyncStorage.removeItem(STORAGE_KEYS.USER_ROLE);
    return true;
  } catch (error) {
    console.error('Logout error:', error);
    return false;
  }
};

export const getUserMobile = async (): Promise<string | null> => {
  return await AsyncStorage.getItem(STORAGE_KEYS.USER_MOBILE);
};