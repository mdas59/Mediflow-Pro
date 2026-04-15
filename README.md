# 🏥 MediFlow Pro | Medical Representative Reporting & Product Management Suite

🏥 MediFlow Pro
MediFlow Pro is a sophisticated MERN-stack application engineered for medical distributors to bridge the gap between field-force reporting and dynamic product catalog management. The platform emphasizes secure data integrity, real-time inventory synchronization, and a streamlined UX for healthcare professionals.

🌟 Core Functionalities
🛡️ Multi-Tier Access Control
The application operates on a strict Role-Based Access Control (RBAC) system to ensure data privacy and operational security:

Guest (Public): Can browse the medical catalog, view detailed product compositions, and submit wholesale inquiries via a secure contact gateway.

Authorized User (Medical Rep): Access to a private dashboard to log field activities, submit doctor visit remarks, and track regional performance.

Super Admin: Full oversight of the ecosystem, including employee performance metrics, inquiry management, and the ability to update the digital pharmacopoeia.

📦 Dynamic Product Engine
Unlike static catalogs, MediFlow Pro utilizes a Hybrid Inventory System:

Cloud Integration: Uses Multer and Cloudinary for high-fidelity medical product imagery.

Smart Categorization: Automatically assigns UI identifiers (Bootstrap icons) based on medical types (e.g., Syrups, Capsules).

Data Integrity: Enforces strict schema validation for product compositions and usage instructions.

🎭 Fluid User Experience
To move away from monotonous data tables, the app implements:

Dynamic Transitions: Smooth state-based rendering to switch between modules without page reloads.

Carousel Insights: Interactive product detail views that break down complex medical features into digestible slides.

Responsive Architecture: A mobile-first approach ensuring medical reps can log reports easily from the field.

🛠️ Technical Stack
Frontend: React.js, Bootstrap 5, Axios, EmailJS
Backend: Node.js, Express.js 
Database: MongoDB Atlas (NoSQL)
Storage: Cloudinary API (Media Hosting)
Security: JWT (JSON Web Tokens), HttpOnly Cookies, Bcrypt

🔐 Security & Authority Handling
The app employs a "Security-First" architecture:

Authentication: Users are verified via JWT stored in secure cookies, preventing XSS attacks.

Authorization Middleware: The backend utilizes custom isAdmin and authenticateToken logic. Every API request is checked against the database role before processing, ensuring that even if a user finds an endpoint, they cannot execute unauthorized commands.

Environment Isolation: Sensitive credentials (Cloudinary keys, Database URIs, Token Secrets) are managed via environment variables, ensuring the codebase remains a "logic-only" shell.

🚀 Getting Started

Prerequisites

Node.js (v16+)

MongoDB Atlas Account

Cloudinary Account (for product images)

Installation

1.Clone the repository:

git clone https://github.com/your-repo/mediflow-pro.git

2.Setup Backend:

cd backend

npm install

3.Create a .env file in the backend folder with these context:

MONGO_URL= your_mongodb_uri

SECRET= your_secret_key

MONGODB_pw= your_mongodb_pw

MONGODB_USERNAME =your_mongodb_username

ADMIN_PW =any_admin_pw

ADMIN_EMAIL= any_admin_email

ACCESS_TOKEN= any_access_token

CLOUD_NAME= your_cloud_name

CLOUD_API_KEY= your_cloud_api_key

CLOUD_API_SECRET= your_cloud_api_secret

4.Setup Frontend:

cd frontend

npm install

5.Create a .env file in the frontend folder:


VITE_API_URL=http://localhost:5000

VITE_EMAILJS_SERVICE_ID = your_service_id

VITE_EMAILJS_PUBLIC_KEY=your_key

VITE_EMAILJS_TEMPLATE_ID = your_template_id

5.Run the Application:

# From root or respective folders

npm run dev


📄 License
This project is part of a professional portfolio. All rights reserved.
(Note: This is a refined version for demonstration purposes and does not contain sensitive client data).

*Developed by Madhusree | [LinkedIn](https://linkedin.com/in/madhusreedas)*
