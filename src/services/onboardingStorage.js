import { File, Paths } from "expo-file-system";
import { Platform } from "react-native";

const STORAGE_KEY = "juno.onboarding.completed";
const COMPLETED_VALUE = "true";
const FILE_NAME = "onboarding-completed.txt";

const getCompletionFile = () => new File(Paths.document, FILE_NAME);

export const hasCompletedOnboarding = async () => {
  if (Platform.OS === "web") {
    return window.localStorage.getItem(STORAGE_KEY) === COMPLETED_VALUE;
  }

  const file = getCompletionFile();
  return file.exists && (await file.text()) === COMPLETED_VALUE;
};

export const markOnboardingComplete = async () => {
  if (Platform.OS === "web") {
    window.localStorage.setItem(STORAGE_KEY, COMPLETED_VALUE);
    return;
  }

  const file = getCompletionFile();
  if (!file.exists) {
    file.create();
  }

  await file.write(COMPLETED_VALUE);
};
