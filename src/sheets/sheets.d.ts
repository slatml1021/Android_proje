import {SheetDefinition} from 'react-native-actions-sheet';

declare module 'react-native-actions-sheet' {
  interface Sheets {
    'language-sheet': SheetDefinition;
  }
}

export {};
