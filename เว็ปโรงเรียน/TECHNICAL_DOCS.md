# 🏗️ Technical Architecture - Firebase Integration

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     User's Browser                           │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ index.html.html (Entry Point)                        │  │
│  │  ├─ styles.css (CSS Styling)                         │  │
│  │  └─ <script type="module" src="script.js">           │  │
│  └──────────────────────────────────────────────────────┘  │
│                           ↓                                  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ script.js (ES Module - Main Application Logic)       │  │
│  │  ├─ imports: firebase-init.js                        │  │
│  │  ├─ State Management (systems, news, mgmt, staff)    │  │
│  │  ├─ Firebase Listeners (real-time data sync)         │  │
│  │  ├─ UI Rendering Functions                          │  │
│  │  ├─ CRUD Operations (C/R/U/D with Firebase)          │  │
│  │  └─ Authentication (Dev & Teacher Login)             │  │
│  └──────────────────────────────────────────────────────┘  │
│                           ↓                                  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ firebase-init.js (Firebase SDK Initialization)       │  │
│  │  ├─ Import Firebase CDN libraries                    │  │
│  │  ├─ Initialize Firebase App                          │  │
│  │  ├─ Setup Auth, Database, Analytics                  │  │
│  │  └─ Export modules for script.js                     │  │
│  └──────────────────────────────────────────────────────┘  │
│                           ↓                                  │
│              (Network/CORS/Firebase CDN)                    │
│                           ↓                                  │
│  ┌─────────────────────────────────────────────────────┐   │
│  │ Browser LocalStorage (Session Persistence)          │   │
│  │  ├─ nirandon_role (guest|teacher|dev)               │   │
│  │  └─ nirandon_user (JSON user data)                  │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                           ↓↑
           (HTTP/HTTPS Connection - Firebase REST API)
                           ↓↑
┌─────────────────────────────────────────────────────────────┐
│                    Firebase Cloud                            │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Firebase Authentication Service                       │  │
│  │  ├─ Auth State Management                            │  │
│  │  └─ Local Persistence                                │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Realtime Database (asia-southeast1)                  │  │
│  │  ├─ /systems/{id}                                    │  │
│  │  ├─ /news/{id}                                       │  │
│  │  ├─ /management/{id}                                 │  │
│  │  └─ /staff/{id}                                      │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ Security Rules                                        │  │
│  │  ├─ .read: true (public read)                        │  │
│  │  └─ .write: true (for testing only!)                 │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagram

### Adding News (Example)

```
User (Developer)
   ↓
   Developer Dashboard
   ├─ Input: newsTitle, newsTag, newsUrl, newsDate
   ↓
   addNews() Function
   ├─ Validate inputs
   ├─ Generate ID (timestamp)
   ├─ Create news object
   ↓
   Firebase: set(ref(database, `news/${id}`), newNews)
   ├─ HTTP POST to Firebase REST API
   ├─ Store in Database
   ↓
   Firebase Listener (onValue)
   ├─ Detect data change
   ├─ Fetch updated news array
   ↓
   script.js State Update
   ├─ newsItems = [updated array]
   ↓
   renderNewsPublic()
   ├─ Generate HTML from newsItems
   ├─ Update DOM
   ↓
   Browser Renders
   ├─ News appears on website
```

### Real-time Data Sync

```
Database Change (from any source)
         ↓
Firebase Realtime Listener
   (onValue callback)
         ↓
Update Local State
(systems/news/mgmt/staff arrays)
         ↓
Trigger Re-render Function
(renderXxxPublic)
         ↓
Update DOM
         ↓
User sees changes
```

---

## Module Structure

### firebase-init.js
**Responsibility:** Firebase SDK initialization & exports

```javascript
// Imports
- initializeApp
- getAuth, setPersistence, browserLocalPersistence
- getDatabase, ref, onValue, set, remove, update
- getAnalytics

// Initialization
- Create Firebase app instance
- Get Auth instance
- Get Database instance

// Exports
All the above modules for use in script.js
```

### script.js
**Responsibility:** Main application logic

```javascript
// Sections:
1. FIREBASE IMPORTS
   - Import from firebase-init.js

2. STATE MANAGEMENT
   - currentRole, loginTarget, currentUser
   - systems, newsItems, mgmtItems, staffItems

3. FIREBASE LISTENERS
   - setupFirebaseListeners()
   - onValue() for each collection

4. NAVIGATION
   - scrollTo(), toggleMobile()

5. AUTHENTICATION
   - openLoginModal()
   - doLogin() - password validation
   - logout() - clear session
   - applyRole() - apply permissions
   - checkSavedLogin() - restore session

6. VIEWS
   - showDashboard()
   - showMain()

7. RENDERING (PUBLIC)
   - renderSystemsPublic()
   - renderNewsPublic()
   - renderMgmtPublic()
   - renderStaffPublic()

8. RENDERING (DASHBOARD)
   - renderDashLists()

9. CRUD OPERATIONS
   - addSystem(), deleteSys()
   - addNews(), deleteNews()
   - addMgmt(), deleteMgmt()
   - addStaff(), deleteStaff()
   - saveStats()

10. EVENT LISTENERS
    - Modal close on overlay click
    - Initialization functions
```

---

## Database Schema

### `/systems/{id}`
```json
{
  "id": 1234567890,
  "name": "เช็คชื่อนักเรียน",
  "url": "https://example.com",
  "teacherOnly": true,
  "devOnly": false,
  "wip": false
}
```

### `/news/{id}`
```json
{
  "id": 1234567890,
  "title": "เปิดรับสมัครนักเรียนใหม่",
  "tag": "ประชาสัมพันธ์",
  "url": "https://facebook.com/post",
  "date": "28 เม.ย. 2569"
}
```

### `/management/{id}`
```json
{
  "id": 1234567890,
  "name": "ผู้รับใบอนุญาต",
  "role": "ประสบการณ์ด้านการบริหาร",
  "icon": "👨‍🎓",
  "img": "https://..."
}
```

### `/staff/{id}`
```json
{
  "id": 1234567890,
  "name": "ฝ่ายวิชาการ",
  "role": "กลุ่มสาระหลัก",
  "icon": "👨‍🏫",
  "img": "https://..."
}
```

---

## Authentication Flow

### Login Process
```
User enters password
         ↓
doLogin() validates against DEV_CREDS
         ↓
if match:
   ├─ Set currentRole
   ├─ Create currentUser object
   ├─ Save to localStorage
   ├─ Close modal
   └─ Call applyRole()
else:
   └─ Show error message
```

### Session Persistence
```
Page load/refresh
         ↓
checkSavedLogin()
   ├─ Read localStorage
   ├─ Restore currentRole & currentUser
   └─ Call applyRole()
         ↓
User remains logged in
```

### Logout Process
```
User clicks logout
         ↓
logout() function
   ├─ Clear currentRole
   ├─ Clear currentUser
   ├─ Remove localStorage items
   ├─ Call applyRole()
   └─ Show main page
```

---

## CRUD Operations

### CREATE (Add)
```javascript
function addNews() {
  // 1. Get input values
  const title = document.getElementById('newNewsTitle').value.trim();
  
  // 2. Validate
  if (!title) return alert('กรุณากรอก');
  
  // 3. Create object
  const id = Date.now();
  const newNews = { id, title, ... };
  
  // 4. Save to Firebase
  set(ref(database, `news/${id}`), newNews);
  
  // 5. Clear form
  document.getElementById('newNewsTitle').value = '';
}
```

### READ (Display)
```javascript
function setupFirebaseListeners() {
  const newsRef = ref(database, 'news');
  
  onValue(newsRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val();
      newsItems = Object.values(data);
    } else {
      newsItems = [];
    }
    renderNewsPublic();
  });
}
```

### UPDATE
Currently not implemented - would require additional form for editing

### DELETE
```javascript
function deleteNews(id) {
  if (confirm('ลบหรือไม่?')) {
    remove(ref(database, `news/${id}`));
  }
}
```

---

## Error Handling

### Firebase Connection Errors
```javascript
// Handled by Firebase SDK automatically
// If connection fails, UI remains visible
// Data updates when connection restored
```

### Validation Errors
```javascript
// Input validation before saving
if (!title) return alert('กรุณากรอก');
```

### Data Structure Errors
```javascript
// Handle both array and object data structures
systems = Array.isArray(data) ? data : Object.values(data);
```

---

## Security Considerations

### Current Security Rules
```json
{
  ".read": true,     // Anyone can read
  ".write": true     // Anyone can write
}
```

### ⚠️ WARNING
These rules are NOT suitable for production!

### Recommended Production Rules
```json
{
  "rules": {
    ".read": true,
    ".write": "auth != null && root.child('admins').child(auth.uid).exists()",
    "systems": { ".read": true },
    "news": { ".read": true },
    "management": { ".read": true },
    "staff": { ".read": true }
  }
}
```

---

## Performance Optimization

### Current Optimizations
- ✅ Real-time listeners (efficient updates)
- ✅ Only render when data changes
- ✅ Event delegation for modals
- ✅ Local state management

### Potential Improvements
- [ ] Implement pagination for large datasets
- [ ] Add caching for offline support
- [ ] Optimize render functions for large lists
- [ ] Implement lazy loading for images
- [ ] Add database indexing for queries

---

## Browser Compatibility

### Required Features
- ES Modules (ES6)
- Fetch API
- LocalStorage
- Promise/async-await

### Supported Browsers
- ✅ Chrome 63+
- ✅ Firefox 67+
- ✅ Safari 11+
- ✅ Edge 79+

### Not Supported
- ❌ Internet Explorer 11
- ❌ Old browsers without ES6 support

---

## Deployment Considerations

### Pre-deployment Checklist
- [ ] Set proper Firebase Security Rules
- [ ] Test all CRUD operations
- [ ] Verify data validation
- [ ] Test error handling
- [ ] Check browser compatibility
- [ ] Optimize images and assets
- [ ] Set up analytics
- [ ] Enable HTTPS
- [ ] Set appropriate CORS headers

### Production Deployment
```
1. Set strict Firebase Rules
2. Enable rate limiting
3. Set up monitoring
4. Configure backups
5. Test disaster recovery
```

---

## Maintenance & Monitoring

### Regular Tasks
- [ ] Monitor Firebase usage/costs
- [ ] Review security rules
- [ ] Backup database periodically
- [ ] Check error logs
- [ ] Update dependencies

### Useful Resources
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Console](https://console.firebase.google.com)
- [Firebase Pricing](https://firebase.google.com/pricing)
