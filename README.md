# **💈 SalonFlow – Intelligent Salon Booking & Management System**

## **📖 Overview**

SalonFlow is a modern salon management platform designed to simplify salon operations while delivering an exceptional customer experience.

Customers can browse services, view stylist availability, book appointments, interact with an AI-powered booking assistant, manage appointments, and earn loyalty rewards.

Administrators gain access to a comprehensive dashboard for managing bookings, services, stylists, customers, rewards, payments, and business analytics. AI capabilities and workflow automation further enhance the platform through conversational booking assistance and automated notifications.

The application follows a containerized microservice architecture powered by **Next.js, Spring Boot, FastAPI, MongoDB, Docker, and n8n**.

---

## **✨ Features**

### **Customer Features**

- User Registration & Authentication
- Browse Salon Services
- View Stylist Availability
- Real-Time Appointment Booking
- Booking History
- Appointment Cancellation
- Loyalty Rewards System
- AI-Powered Booking Assistant
- Automated Email Notifications

### **Admin Features**

- Secure Admin Authentication
- Booking Management Dashboard
- Customer Search & Management
- Stylist Management
- Service Management
- Reward Management
- Business Statistics Dashboard
- Stylist Performance Leaderboard
- Payment & Booking Status Management

### **AI Features**

- 🤖 Conversational Booking Assistant
- Natural Language Appointment Scheduling
- Context-Aware Chat Sessions
- Intelligent Booking Confirmation
- Session Memory Management

### **Automation**

- Booking Confirmation Emails
- Appointment Reminder Emails
- Cancellation Notifications
- Loyalty Reward Notifications
- n8n Workflow Automation

---

## **🛠️ Tech Stack**

### **Frontend**

- Next.js
- React
- TypeScript
- Tailwind CSS

### **Backend**

- Spring Boot
- Java 21
- Spring Security
- Spring Data MongoDB

### **AI Service**

- FastAPI
- Python
- LangChain
- LangGraph
- Groq LLM

### **Database**

- MongoDB Atlas

### **Automation**

- n8n

### **DevOps**

- Docker
- Docker Compose

---

## **📂 Project Structure**

```text
SalonFlow/
│
├── frontend/                 # Next.js Frontend
├── app/                      # FastAPI AI Service
├── src/                      # Spring Boot Backend
├── docker-compose.yml
├── Dockerfile
├── Dockerfile.fastapi
├── .env.example
├── README.md
└── LICENSE
```

---

## **⚙️ Configuration**

Create a `.env` file in the project root using the provided `.env.example` template.

### **Environment Variables**

```env
# MongoDB
MONGODB_URI=

# Groq API
GROQ_API_KEY=

# Spring Boot
SPRING_BOOT_BASE_URL=http://backend:8081

# n8n Webhooks
N8N_BOOKING_WEBHOOK=
N8N_CANCELLATION_WEBHOOK=
N8N_REMINDER_WEBHOOK=
N8N_SERVICE_WEBHOOK=
```

---

## **🚀 Future Enhancements**

- Online Payment Gateway Integration
- SMS & WhatsApp Notifications
- Multi-Branch Salon Support
- AI-Based Stylist Recommendation
- Google Calendar Synchronization
- Customer Reviews & Ratings
- Inventory & Product Management
- Advanced Business Analytics Dashboard
- Mobile Application
- AI-Based Business Insights

---

## **📜 License**

This project is licensed under the **MIT License**.

See the **LICENSE** file for more information.

---

<div align="center">

### **SalonFlow**

*Intelligent Salon Booking & Management System*

**Built with ❤️ using Next.js, Spring Boot, FastAPI, MongoDB, Docker, and AI.**

</div>
