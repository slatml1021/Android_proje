import {useEffect} from 'react';
import auth from '@react-native-firebase/auth';
import {DEMO_MODE} from '../constants/demoAuth';
import {setAuthUser} from '../redux/slices/authSlice';
import {clearBudgetState} from '../redux/slices/budgetSlice';
import {fetchBudgetItems} from '../redux/slices/budgetSlice';
import {useAppDispatch} from '../redux/hooks';

const mapFirebaseUser = user => {
  if (!user) {
    return null;
  }

  return {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName,
    photoURL: user.photoURL,
  };
};

const useAuthListener = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (DEMO_MODE) {
      return undefined;
    }

    const unsubscribe = auth().onAuthStateChanged(user => {
      const mappedUser = mapFirebaseUser(user);
      dispatch(setAuthUser(mappedUser));

      if (mappedUser?.uid) {
        dispatch(fetchBudgetItems(mappedUser.uid));
      } else {
        dispatch(clearBudgetState());
      }
    });

    return unsubscribe;
  }, [dispatch]);
};

export default useAuthListener;
