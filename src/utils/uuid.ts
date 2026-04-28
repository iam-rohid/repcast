import { getRandomValues } from "expo-crypto";
import { v4 } from "uuid";

export const generateUUID = () => {
  const random = new Uint8Array(16);
  getRandomValues(random);

  return v4({
    random,
  });
};
