# AutoTrans - Translation Service Platform

A comprehensive translation service platform built with Angular Material and Spring Boot, featuring Keycloak OIDC authentication and DeepL API integration.

## Features

- **OIDC SSO Authentication** - Secure authentication using Keycloak
- **Real-time Text Translation** - Translation appears as you type with debouncing
- **File Translation** - Support for PDF, Word (.docx), and Excel (.xlsx, .xls) files
- **API Key Management** - Generate and manage API keys for programmatic access
- **Usage Tracking** - Comprehensive logging of all translation activities
- **Admin Dashboard** - View usage statistics and manage user limits
- **Rate Limiting** - Per-user rate limiting to prevent abuse
- **Role-based Access Control** - Admin features restricted to admin role

## Technology Stack

### Backend
- **Spring Boot 3.2.0** - Java framework
- **Spring Security OAuth2** - Resource server with JWT
- **PostgreSQL** - Database
- **Liquibase** - Database migrations
- **DeepL API** - Translation service
- **Bucket4j** - Rate limiting
- **Apache POI** - Excel/Word processing
- **Apache PDFBox** - PDF processing

### Frontend
- **Angular 17** - Frontend framework
- **Angular Material** - UI components
- **angular-oauth2-oidc** - OAuth2/OIDC client
- **RxJS** - Reactive programming

### Infrastructure
- **Keycloak 23** - Identity and access management
- **Docker Compose** - Container orchestration

## Prerequisites

- **Java 17** or higher
- **Node.js 18** or higher
- **Maven 3.6** or higher
- **Docker & Docker Compose**
- **DeepL API Key** - Get from https://www.deepl.com/pro-api

## Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd autotrans
```

### 2. Start Infrastructure Services

```bash
docker-compose up -d
```

This will start:
- PostgreSQL on port 5432
- Keycloak on port 8080

### 3. Configure Keycloak

1. Open http://localhost:8080
2. Login with admin/admin
3. Create a new realm called `autotrans`
4. Create a client:
   - Client ID: `autotrans-frontend`
   - Client Protocol: `openid-connect`
   - Access Type: `public`
   - Valid Redirect URIs: `http://localhost:4200/*`
   - Web Origins: `http://localhost:4200`
5. Create roles:
   - Go to Realm Roles
   - Create role: `admin`
   - Create role: `user`
6. Create a test user:
   - Go to Users → Add User
   - Username: `testuser`
   - Set password in Credentials tab
   - Assign roles in Role Mappings

### 4. Configure Backend

Create `.env` file in the project root:

```bash
cp .env.example .env
```

Edit `.env` and set your DeepL API key:

```properties
DEEPL_API_KEY=your-actual-deepl-api-key
```

### 5. Start Backend

```bash
cd backend
mvn spring-boot:run
```

The backend will start on http://localhost:8081

### 6. Start Frontend

```bash
cd frontend
npm install
npm start
```

The frontend will start on http://localhost:4200

## Usage

### Text Translation

1. Navigate to http://localhost:4200
2. Login with your Keycloak credentials
3. Go to "Translate" page
4. Enter text in the source text area
5. Translation appears automatically as you type
6. Select source/target languages as needed

### File Translation

1. Go to "File Translation" page
2. Click "Select File" and choose a PDF, Word, or Excel file
3. Select target language
4. Click "Translate File"
5. Translated file will download automatically

### API Key Management

1. Go to "API Keys" page
2. Click "Create API Key"
3. Enter name and description
4. Copy the generated API key
5. Use the API key in your applications:

```bash
curl -X POST http://localhost:8081/api/translate/text/api-key \
  -H "X-API-Key: at_your-api-key-here" \
  -H "Content-Type: application/json" \
  -d '{
    "text": "Hello, world!",
    "targetLanguage": "de"
  }'
```

### Admin Features (Admin Role Required)

1. Go to "Admin" page
2. View all users and their usage statistics
3. Update user translation limits
4. View detailed statistics per user

## Configuration

### Backend Configuration

Edit `backend/src/main/resources/application.yml`:

- **Database**: Connection settings for PostgreSQL
- **Keycloak**: OAuth2 configuration
- **DeepL**: API endpoint and key
- **Rate Limiting**: Default set to 60 requests per minute
- **Default Limit**: 1,000,000 characters per user

### Frontend Configuration

Edit `frontend/src/environments/environment.ts`:

- **apiUrl**: Backend API endpoint
- **Keycloak**: OAuth2 configuration (in auth.service.ts)

## API Endpoints

### Translation Endpoints

- `POST /api/translate/text` - Translate text (OAuth2)
- `POST /api/translate/text/realtime` - Real-time translation (OAuth2)
- `POST /api/translate/text/api-key` - Translate with API key
- `POST /api/translate/file/pdf` - Translate PDF file
- `POST /api/translate/file/word` - Translate Word file
- `POST /api/translate/file/excel` - Translate Excel file

### API Key Endpoints

- `GET /api/api-keys` - List user's API keys
- `POST /api/api-keys` - Create new API key
- `DELETE /api/api-keys/{id}` - Delete API key
- `PUT /api/api-keys/{id}/deactivate` - Deactivate API key

### Admin Endpoints (Admin Role)

- `GET /admin/users` - List all users
- `GET /admin/statistics` - Get all usage statistics
- `GET /admin/statistics/{userId}` - Get user statistics
- `PUT /admin/users/{userId}/limit` - Update user limit

## Database Schema

### Tables

- **user_profiles** - User information and limits
- **api_keys** - Generated API keys
- **translation_logs** - Translation history and usage

### Migrations

Database migrations are managed with Liquibase and run automatically on startup.

## Development

### Backend Development

```bash
cd backend
mvn clean install
mvn spring-boot:run
```

### Frontend Development

```bash
cd frontend
npm install
ng serve
```

### Running Tests

```bash
# Backend tests
cd backend
mvn test

# Frontend tests
cd frontend
npm test
```

## Security Features

- **OAuth2/OIDC** - Secure authentication via Keycloak
- **JWT Tokens** - Stateless authentication
- **Role-based Access Control** - Admin features protected
- **API Key Authentication** - Separate authentication for API access
- **Rate Limiting** - Prevent abuse
- **CORS Configuration** - Cross-origin security

## Monitoring & Logging

- All translations are logged with user, timestamp, and character count
- Usage statistics available in admin dashboard
- Application logs available in console/file

## Troubleshooting

### Keycloak Connection Issues

- Ensure Keycloak is running: `docker-compose ps`
- Check Keycloak logs: `docker-compose logs keycloak`
- Verify realm and client configuration

### Database Connection Issues

- Check PostgreSQL: `docker-compose ps postgres`
- Verify credentials in application.yml
- Check database logs: `docker-compose logs postgres`

### DeepL API Issues

- Verify API key is correct
- Check API quota at DeepL dashboard
- Ensure API endpoint matches your plan (free vs pro)

## Production Deployment

### Backend

1. Build JAR: `mvn clean package`
2. Set environment variables
3. Run: `java -jar target/autotrans-backend-1.0.0.jar`

### Frontend

1. Build: `ng build --configuration production`
2. Serve from `dist/` directory
3. Configure web server (nginx, apache)

### Docker Deployment

Update docker-compose.yml for production:
- Use persistent volumes
- Set strong passwords
- Configure SSL/TLS
- Use production Keycloak mode

## License

[Your License Here]

## Support

For issues and questions, please contact [Your Contact Info]
