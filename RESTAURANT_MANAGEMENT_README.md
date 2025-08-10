# Restaurant Management System

A comprehensive restaurant management feature that allows users to create custom restaurant tables and assign them to waiters. The system provides a beautiful, modern interface for managing restaurant operations.

## 🎯 Features

### Table Management
- **Create Custom Tables**: Add tables with custom names, capacities, and locations
- **Table Locations**: Organize tables by areas (Main Floor, Patio, VIP Area)
- **Status Tracking**: Real-time status updates (Available, Occupied, Reserved, Cleaning)
- **Capacity Management**: Set table capacity from 1-20 people
- **Table Descriptions**: Add detailed descriptions and notes for each table

### Waiter Management
- **Waiter Profiles**: Create waiter profiles with contact information
- **Table Assignments**: Assign waiters to specific tables
- **Status Management**: Track active/inactive waiter status
- **Assignment Tracking**: View which tables each waiter is responsible for

### Restaurant Dashboard
- **Visual Floor Plan**: Interactive restaurant layout with color-coded table status
- **Real-time Statistics**: Live overview of table availability and waiter assignments
- **Status Legend**: Clear visual indicators for different table states
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

## 🚀 Getting Started

### Navigation
The restaurant management system is accessible through the main navigation menu:

1. **Restaurant** → **Dashboard**: View the restaurant floor plan
2. **Restaurant** → **Table Management**: Create and manage tables
3. **Restaurant** → **Waiter Management**: Manage waiters and assignments

### Quick Start Guide

#### 1. Creating Tables
1. Navigate to **Restaurant** → **Table Management**
2. Click the **+** button (FAB) to add a new table
3. Fill in the table details:
   - **Table Name**: e.g., "Table 1", "VIP 1", "Patio 2"
   - **Capacity**: Number of people the table can accommodate
   - **Location**: Choose from Main Floor, Patio, or VIP Area
   - **Description**: Optional notes about the table
   - **Assigned Waiter**: Optional waiter assignment

#### 2. Managing Waiters
1. Navigate to **Restaurant** → **Waiter Management**
2. Click the **+** button to add a new waiter
3. Fill in waiter details:
   - **Name**: Waiter's full name
   - **Employee Code**: Unique identifier
   - **Phone**: Contact number
   - **Email**: Email address
   - **Status**: Active or Inactive

#### 3. Viewing Restaurant Status
1. Navigate to **Restaurant** → **Dashboard**
2. View the visual floor plan with color-coded tables
3. Click on any table to see detailed information
4. Monitor real-time statistics at the top of the dashboard

## 🎨 Design Features

### Beautiful UI/UX
- **Modern Material Design**: Clean, professional interface
- **Color-coded Status**: Easy visual identification of table states
- **Smooth Animations**: Hover effects and transitions
- **Responsive Layout**: Optimized for all screen sizes
- **Interactive Elements**: Clickable tables and cards

### Status Color Scheme
- 🟢 **Green**: Available tables
- 🔴 **Red**: Occupied tables
- 🟡 **Yellow**: Reserved tables
- 🔵 **Blue**: Tables being cleaned

### Layout Organization
- **Main Floor**: Primary dining area
- **Patio**: Outdoor seating area
- **VIP Area**: Premium seating section

## 📊 Statistics Dashboard

The system provides comprehensive statistics:

- **Total Tables**: Complete count of all tables
- **Available Tables**: Tables ready for customers
- **Occupied Tables**: Tables currently in use
- **Active Waiters**: Number of active staff members

## 🔧 Technical Implementation

### API Structure
```
src/api/restaurant/
├── getTables.ts          # Fetch all tables
├── createTable.ts        # Create new table
├── updateTable.ts        # Update existing table
├── deleteTable.ts        # Delete table
└── getWaiters.ts         # Fetch all waiters
```

### Component Structure
```
src/routes/restaurant/
├── index.tsx                    # Main restaurant landing page
├── TableManagement.tsx          # Table management interface
├── WaiterManagement.tsx         # Waiter management interface
└── RestaurantDashboard.tsx      # Visual dashboard
```

### Data Models

#### Table Interface
```typescript
interface Table {
  id: string;
  name: string;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved' | 'cleaning';
  assignedWaiter?: string;
  waiterName?: string;
  location?: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}
```

#### Waiter Interface
```typescript
interface Waiter {
  id: string;
  name: string;
  employeeCode: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  assignedTables?: string[];
}
```

## 🎯 Use Cases

### Restaurant Managers
- **Table Setup**: Configure restaurant layout and table arrangements
- **Staff Management**: Assign waiters to specific sections or tables
- **Real-time Monitoring**: Track table status and waiter assignments
- **Capacity Planning**: Optimize table usage and waiter workload

### Wait Staff
- **Table Overview**: See assigned tables and their current status
- **Status Updates**: Update table status as customers arrive/leave
- **Assignment Tracking**: Know which tables they're responsible for

### Host Staff
- **Table Availability**: Quickly identify available tables
- **Seating Decisions**: Make informed decisions about table assignments
- **Reservation Management**: Track reserved tables and timing

## 🔄 Future Enhancements

### Planned Features
- **Reservation System**: Advanced booking and reservation management
- **Order Integration**: Connect with POS system for order tracking
- **Analytics Dashboard**: Detailed reports on table usage and waiter performance
- **Mobile App**: Native mobile application for waiters
- **Real-time Updates**: WebSocket integration for live status updates
- **Table History**: Track table usage patterns and customer preferences

### Technical Improvements
- **Backend API**: Full REST API implementation
- **Database Integration**: Persistent data storage
- **Authentication**: Role-based access control
- **Real-time Sync**: Live updates across all connected devices

## 🛠️ Development Notes

### Demo Data
The current implementation uses demo data located in:
```
src/Utils/restaurantDemoData.ts
```

### API Integration
To integrate with a real backend, update the API functions in:
```
src/api/restaurant/
```

Replace the demo data returns with actual API calls to your backend endpoints.

### Styling
The system uses Material-UI (MUI) for consistent, professional styling. All components follow the established design system and are fully responsive.

## 📱 Responsive Design

The restaurant management system is fully responsive and works on:
- **Desktop**: Full-featured interface with detailed views
- **Tablet**: Optimized layout for touch interaction
- **Mobile**: Streamlined interface for on-the-go management

## 🎉 Conclusion

This restaurant management system provides a comprehensive solution for managing restaurant tables and waiter assignments. With its beautiful design, intuitive interface, and powerful features, it enhances restaurant operations and improves customer service efficiency.

The system is ready for immediate use with demo data and can be easily integrated with a backend API for production deployment.

