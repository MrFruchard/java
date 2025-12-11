# Let's Play - Setup and Running Instructions

## Prerequisites

Before running this application, ensure you have the following installed:

1. **Java Development Kit (JDK) 17 or higher**
   - Download from: https://www.oracle.com/java/technologies/downloads/
   - Verify installation: `java -version`

2. **Maven 3.6+**
   - Download from: https://maven.apache.org/download.cgi
   - Verify installation: `mvn -version`

3. **MongoDB 6.0+**
   - Download from: https://www.mongodb.com/try/download/community
   - Or use Docker: `docker run -d -p 27017:27017 --name mongodb mongo:latest`

## MongoDB Setup

### Option 1: Local MongoDB Installation

1. Start MongoDB service:
   ```bash
   # On macOS with Homebrew
   brew services start mongodb-community

   # On Linux
   sudo systemctl start mongod

   # On Windows
   net start MongoDB
   ```

2. Verify MongoDB is running:
   ```bash
   mongosh
   ```

### Option 2: MongoDB with Docker

```bash
# Start MongoDB container
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Verify it's running
docker ps
```

## Application Setup

### 1. Clone or Navigate to Project Directory

```bash
cd /Users/somaze/IdeaProjects/java/lets-play
```

### 2. Build the Project

```bash
mvn clean install
```

This command will:
- Download all dependencies
- Compile the code
- Run tests (if any)
- Package the application

### 3. Configure the Application (Optional)

Edit `src/main/resources/application.properties` if you need to change:
- MongoDB connection details
- Server port
- JWT secret key (recommended for production)

```properties
# MongoDB Configuration
spring.data.mongodb.host=localhost
spring.data.mongodb.port=27017
spring.data.mongodb.database=letsplay

# JWT Configuration
jwt.secret=YourVerySecretKeyForJWTTokenGenerationMustBeLongEnough256BitsMinimum
jwt.expiration=86400000

# Server Configuration
server.port=8080
```

## Running the Application

### Method 1: Using Maven

```bash
mvn spring-boot:run
```

### Method 2: Using JAR File

```bash
# Build the JAR
mvn clean package

# Run the JAR
java -jar target/lets-play-1.0.0.jar
```

### Method 3: Using IDE

1. Open the project in your IDE (IntelliJ IDEA, Eclipse, VS Code)
2. Run the main class: `com.letsplay.LetsPlayApplication`

## Verify the Application is Running

Once started, you should see:
```
Started LetsPlayApplication in X seconds
```

The application will be available at: **http://localhost:8080**

## Testing the API

### Using cURL

#### 1. Register a User

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123",
    "role": "user"
  }'
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "type": "Bearer",
  "email": "john@example.com",
  "role": "user"
}
```

#### 2. Login

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

#### 3. Get All Products (Public - No Auth Required)

```bash
curl -X GET http://localhost:8080/api/products
```

#### 4. Create a Product (Requires Authentication)

```bash
curl -X POST http://localhost:8080/api/products \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "name": "Laptop",
    "description": "Gaming laptop",
    "price": 1299.99
  }'
```

#### 5. Get All Users (Admin Only)

```bash
# First, register an admin user
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "admin123",
    "role": "admin"
  }'

# Then get all users with admin token
curl -X GET http://localhost:8080/api/users \
  -H "Authorization: Bearer ADMIN_TOKEN_HERE"
```

### Using Postman

1. Import the following endpoints:
   - `POST http://localhost:8080/api/auth/register`
   - `POST http://localhost:8080/api/auth/login`
   - `GET http://localhost:8080/api/products`
   - `POST http://localhost:8080/api/products`
   - `GET http://localhost:8080/api/products/{id}`
   - `PUT http://localhost:8080/api/products/{id}`
   - `DELETE http://localhost:8080/api/products/{id}`
   - `GET http://localhost:8080/api/users`
   - `GET http://localhost:8080/api/users/{id}`
   - `PUT http://localhost:8080/api/users/{id}`
   - `DELETE http://localhost:8080/api/users/{id}`

2. For protected endpoints, add the Authorization header:
   - Type: Bearer Token
   - Token: (paste your JWT token)

## API Endpoints Summary

### Public Endpoints (No Authentication Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and get JWT token |
| GET | `/api/products` | Get all products |
| GET | `/api/products/{id}` | Get product by ID |

### Protected Endpoints (Authentication Required)

| Method | Endpoint | Description | Required Role |
|--------|----------|-------------|---------------|
| POST | `/api/products` | Create a product | user/admin |
| PUT | `/api/products/{id}` | Update product | owner/admin |
| DELETE | `/api/products/{id}` | Delete product | owner/admin |
| GET | `/api/users` | Get all users | admin |
| GET | `/api/users/{id}` | Get user by ID | admin |
| PUT | `/api/users/{id}` | Update user | admin |
| DELETE | `/api/users/{id}` | Delete user | admin |

## Security Features Implemented

- ✅ **Password Hashing**: Passwords are hashed using BCrypt before storing
- ✅ **Input Validation**: All inputs are validated using Bean Validation annotations
- ✅ **JWT Authentication**: Token-based authentication system
- ✅ **Role-Based Access Control**: Admin and User roles with different permissions
- ✅ **CORS Protection**: Configured for specific origins
- ✅ **Rate Limiting**: Login endpoint is rate-limited to 5 requests per minute
- ✅ **Error Handling**: Global exception handler prevents 5XX errors
- ✅ **Sensitive Data Protection**: Passwords are not returned in API responses

## Troubleshooting

### MongoDB Connection Error

If you see: `MongoSocketOpenException: Exception opening socket`

**Solution**: Ensure MongoDB is running
```bash
# Check if MongoDB is running
mongosh

# If not, start it
brew services start mongodb-community  # macOS
sudo systemctl start mongod  # Linux
```

### Port Already in Use

If you see: `Port 8080 is already in use`

**Solution**: Change the port in `application.properties`:
```properties
server.port=8081
```

### JWT Token Expired

If you get authentication errors:

**Solution**: Login again to get a new token. Tokens expire after 24 hours by default.

## Project Structure

```
lets-play/
├── src/
│   ├── main/
│   │   ├── java/com/letsplay/
│   │   │   ├── controller/      # REST Controllers
│   │   │   ├── service/         # Business Logic
│   │   │   ├── repository/      # MongoDB Repositories
│   │   │   ├── model/           # Entity Models
│   │   │   ├── dto/             # Data Transfer Objects
│   │   │   ├── security/        # Security Configuration
│   │   │   ├── exception/       # Exception Handling
│   │   │   └── LetsPlayApplication.java
│   │   └── resources/
│   │       └── application.properties
│   └── test/
├── pom.xml
├── README.md
├── COURSE.md
├── AUDIT.md
└── SETUP.md
```

## Support

For issues or questions:
1. Check the COURSE.md file for detailed explanations
2. Review the README.md for project requirements
3. Check the MongoDB logs: `tail -f /usr/local/var/log/mongodb/mongo.log`
4. Check the application logs in the console

## License

This is an educational project for learning Spring Boot, MongoDB, and JWT authentication.
