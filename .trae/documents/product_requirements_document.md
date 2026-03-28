# Product Requirements Document (PRD) - musicOnline.com

## 1. Introduction
musicOnline.com is a C2C (Consumer-to-Consumer) marketplace for vinyl records. It allows music enthusiasts (18+) to buy and sell vinyl records (albums, singles, EPs). The platform ensures content quality through administrative review.

## 2. User Roles
- **Guest**: Can view the home page, search for music, and view product details. Cannot buy or sell.
- **Registered User (Retailer)**: Can search, view details, manage their own inventory (add/edit/delete vinyls), and view their profile. Requires a registration fee (simulated).
- **Administrator**: Can log in to a secure backend to review and approve/reject user-submitted vinyls.

## 3. Core Features
### 3.1 User Authentication
- **Registration**: Users can sign up with username, password, email, and full name. Retailers are marked as such.
- **Login**: Secure login for users and admins.
- **Session Management**: Maintain user state across pages.
- **Logout**: Securely terminate the session.

### 3.2 Product Discovery
- **Search**: Search by Artist, Album, Single, or EP name.
- **Filtering/Sorting**: Filter by genre, year, price (optional but good for "Database Query" requirement).
- **Product Details**: View detailed information including image (placeholder), price, condition, description, and seller.

### 3.3 Inventory Management (User)
- **Add Vinyl**: Upload details of a vinyl record (Title, Artist, Type, Price, Description, Image URL/Placeholder).
- **Edit Vinyl**: Modify existing listings.
- **Delete Vinyl**: Remove listings.
- **My Listings**: View all vinyls uploaded by the current user.

### 3.4 Administration
- **Dashboard**: View pending vinyl submissions.
- **Review**: Approve or reject vinyls. Only approved vinyls appear in search results.

## 4. Non-Functional Requirements
- **Security**:
  - Sanitize all form inputs.
  - Prevent SQL Injection (use parameterized queries/ORM).
  - Secure Password Storage (hashing).
  - HTTPS (simulated in dev).
- **Performance**: Fast loading, optimized assets.
- **Responsiveness**: Works on Desktop and Mobile devices.
- **Reliability**: robust error handling.

## 5. UI/UX Guidelines
- **Theme**: Professional, clean, music-oriented.
- **Navigation**: Clear menu for Home, Search, Login/Register, Dashboard.
- **Feedback**: Success/Error messages for actions.
