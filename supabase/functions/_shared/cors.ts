// Web, Capacitor (capacitor://localhost, https://localhost), Tauri (tauri://localhost, https://tauri.localhost)
// ve Expo/dev sunucularından gelen istekler için. Kimlik doğrulama Bearer token ile yapıldığı için
// çerez gerektirmez ve "*" güvenle kullanılabilir.
export const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};
