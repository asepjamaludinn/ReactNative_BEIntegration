import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { Alert } from "react-native";

export const API_URL = process.env.EXPO_PUBLIC_API_URL;

const getAuthToken = async () => {
  try {
    return await AsyncStorage.getItem("userToken");
  } catch (e) {
    console.error("Failed to fetch the auth token from storage", e);
    return null;
  }
};

export const apiRequest = async (
  endpoint: string,
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
  body?: any,
  isProtected: boolean = true
) => {
  try {
    const headers: HeadersInit = {};

    if (isProtected) {
      const token = await getAuthToken();
      if (!token) {
        // [PERBAIKAN] Jika tidak ada token, langsung logout tanpa membuat request
        console.log("Authentication token not found. Logging out.");
        await AsyncStorage.multiRemove(["userToken", "userRole"]);
        router.replace("/(auth)/login");
        return null;
      }
      headers["Authorization"] = `Bearer ${token}`;
    }

    let requestBody: BodyInit | null = null;

    if (body) {
      if (body instanceof FormData) {
        requestBody = body;
      } else {
        headers["Content-Type"] = "application/json";
        requestBody = JSON.stringify(body);
      }
    }

    const response = await fetch(`${API_URL}/api${endpoint}`, {
      method,
      headers,
      body: requestBody,
    });

    // [PERBAIKAN UTAMA] Tangani error otentikasi secara terpusat
    if (response.status === 401 || response.status === 403) {
      console.log("Authentication error from server. Logging out.");
      await AsyncStorage.multiRemove(["userToken", "userRole"]);

      // Menggunakan replace agar pengguna tidak bisa kembali ke layar sebelumnya yang rusak
      router.replace("/(auth)/login");

      Alert.alert(
        "Session Expired",
        "Your session has expired. Please log in again."
      );
      return null; // Menghentikan eksekusi lebih lanjut
    }

    // Coba parsing JSON setelah memeriksa status, karena response error mungkin tidak berisi JSON
    const responseData = await response.json();

    if (!response.ok) {
      const errorMessage =
        responseData.error || "An unexpected error occurred.";
      Alert.alert("Error", errorMessage);
      console.error("API Error:", responseData);
      return null;
    }

    return responseData;
  } catch (error: any) {
    console.error(`API request failed: ${error.message}`);
    if (error.message.includes("Network request failed")) {
      Alert.alert(
        "Connection Error",
        "Could not connect to the server. Please check your network."
      );
    } else if (error.message.toLowerCase().includes("json")) {
      // Menangani kasus di mana server mengembalikan error non-JSON
      console.error("Failed to parse JSON response from server.");
      Alert.alert(
        "Server Error",
        "Received an invalid response from the server."
      );
    }
    return null;
  }
};
