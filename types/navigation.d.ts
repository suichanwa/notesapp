import { RootStackParamList } from "./app";

export type { RootStackParamList };

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
