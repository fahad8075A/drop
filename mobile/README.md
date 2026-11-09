# DropPilot Mobile Application 🚀

A React Native & Expo mobile application built for the **DropPilot Multi-Tenant Dropshipping SaaS** platform.

---

## 📱 Features Included

1. **Authentication**
   - Direct integration with Express backend (`/api/v1/auth/login`, `/api/v1/auth/register`, `/api/v1/auth/me`).
   - Secure JWT token storage with `expo-secure-store`.
   - Auto session restoration on app boot.
   - 1-tap demo login shortcuts (Merchant Alex, Admin, Demo Store).
   - In-app Server Configuration modal for dynamic IP changes when testing on Expo Go.

2. **Dashboard & Executive Analytics**
   - Real-time Gross Revenue, Total Orders, Synced Catalog Products, and Pending Fulfillment metrics.
   - Interactive SVG 7-Day Revenue Velocity line chart.
   - Recent customer transactions list with direct drill-down.
   - Quick action shortcuts (Add Product, New Store, Upgrade Plan).

3. **Bottom Tab Navigation**
   - **Home**: Live command center & charts.
   - **Orders**: Status filtering (All, Pending, Paid, Fulfilled), customer details, order fulfillment triggers.
   - **Products**: Searchable catalog, inventory tracker, and automated profit & margin calculator.
   - **Stores**: Multi-tenant store network switcher, configuration, and one-tap live publishing.
   - **Profile**: Merchant account profile, subscription plan status, server settings, and push notifications.

4. **Store Management**
   - View all tenant storefronts (`/api/v1/stores`).
   - Switch active store from anywhere via the top header store pill.
   - Publish storefront with live URL (`slug.droppilot.store`).
   - Create new stores with slug validation.

5. **Product Management**
   - Search by title or SKU.
   - Full profit analysis: Supplier Wholesale vs. Retail Price vs. Payment Gateway Fees vs. Estimated Net Profit Margin.
   - Add new products and update inventory stock counts.
   - Delete product with safety confirmation.

6. **Order Management & Fulfillment**
   - Filter orders by payment & fulfillment status.
   - Order items breakdown, shipping addresses, totals.
   - Trigger automated supplier fulfillment (`/api/v1/orders/:storeId/orders/:orderId/fulfill`).
   - Update order status (Paid, Fulfilled, Cancelled).

7. **Subscriptions & Payments**
   - View plans (Starter, Scale & Growth, High Volume Enterprise).
   - Razorpay payment checkout integration test and activation.

8. **Push Notifications**
   - Foreground notification handler configured with `expo-notifications`.
   - Test button on Profile screen to simulate new order notification banners.

---

## 🛠️ Tech Stack

- **Framework**: React Native 0.88, Expo SDK 58
- **Language**: TypeScript (Strict mode enabled)
- **Navigation**: React Navigation 7 (Native Stack & Bottom Tabs)
- **State & Caching**: TanStack Query (React Query v5) + React Context (`AuthContext`)
- **HTTP Client**: Axios with automatic JWT Bearer token & `X-Store-Id` tenant injection
- **Security**: Expo SecureStore (hardware-backed keychain / keystore)
- **Graphics**: React Native SVG
- **UI Design**: Modern high-contrast dark theme (#0B0F19 background, Slate/Indigo/Emerald/Sky palette)

---

## 🚀 How to Run on Android via Expo Go

### Step 1: Start your DropPilot Express Backend
Make sure your backend server is running and accessible over your local network:
```bash
# In the project root:
npm run dev:server
```
*Production backend: `https://drop-1-g1wz.onrender.com/api/v1`*

### Step 2: Start the Expo Mobile App
Open a separate terminal window and run:
```bash
# In the project root:
npm run dev:mobile

# OR navigate to the mobile folder:
cd mobile
npx expo start -c
```

### Step 3: Open on your Mobile Device
1. Install **Expo Go** from Google Play Store or Apple App Store.
2. Open Expo Go and scan the QR code displayed in your terminal.
3. The mobile app automatically points to the production backend:
   `https://drop-1-g1wz.onrender.com/api/v1`
4. If you need to inspect or verify the backend server address:
   - On the Mobile Login screen or Profile screen, tap **"Server Config"**.
   - Tap "Test Connection" to verify the server is reachable!

### Step 4: Login with Demo Accounts
You can tap the quick demo buttons on the login screen or use:
- **Merchant Alex**: `alex@droppilot.com` / `OwnerPass123!`
- **Platform Admin**: `admin@droppilot.com` / `AdminPass123!`
- **Demo Store**: `demo@merchant.com` / `password123`

---

## 📲 Building for Production (APK / AAB & iOS)

To create a standalone Android APK for direct installation or Google Play AAB:
1. Install EAS CLI: `npm install -g eas-cli`
2. Log in to Expo: `eas login`
3. Configure build: `eas build:configure`
4. Build APK for Android:
   ```bash
   eas build -p android --profile preview
   ```
5. Build iOS IPA:
   ```bash
   eas build -p ios --profile preview
   ```

