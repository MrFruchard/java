# Let's Play - Guide d'apprentissage

## Introduction au Projet

Ce projet vous permet de maîtriser les concepts fondamentaux du développement backend moderne avec Spring Boot. Vous allez créer une API RESTful complète avec authentification, gestion de données et sécurité.

---

## 1. Technologies et Concepts Clés

### Spring Boot
**Qu'est-ce que c'est ?**
- Framework Java qui simplifie la création d'applications web
- Configure automatiquement votre application
- Intègre un serveur embarqué (Tomcat)
- Permet de démarrer rapidement sans configuration XML complexe

**Pourquoi l'utiliser ?**
- Réduit le code boilerplate
- Grande communauté et documentation
- Écosystème riche (Spring Security, Spring Data, etc.)

### MongoDB
**Qu'est-ce que c'est ?**
- Base de données NoSQL orientée documents
- Stocke les données au format JSON-like (BSON)
- Schéma flexible (pas de structure rigide comme SQL)

**Différences avec SQL :**
- Pas de tables → Collections
- Pas de lignes → Documents
- Pas de jointures complexes → Documents imbriqués
- Plus flexible pour des structures de données qui évoluent

**Exemple de document MongoDB :**
```json
{
  "_id": "507f1f77bcf86cd799439011",
  "name": "Jean Dupont",
  "email": "jean@example.com",
  "role": "user"
}
```

### API REST
**Qu'est-ce que REST ?**
REST (Representational State Transfer) est un style architectural pour les APIs web.

**Principes REST :**
- Utilisation des méthodes HTTP standards
- URLs représentent des ressources
- Stateless (sans état) : chaque requête contient toute l'information nécessaire

**Méthodes HTTP et leur utilisation :**
- `GET` : Récupérer des données (lecture)
- `POST` : Créer une nouvelle ressource
- `PUT` : Mettre à jour une ressource complète
- `PATCH` : Mettre à jour partiellement une ressource
- `DELETE` : Supprimer une ressource

**Exemples d'endpoints REST :**
```
GET    /api/users          → Liste tous les utilisateurs
GET    /api/users/123      → Récupère l'utilisateur avec ID 123
POST   /api/users          → Crée un nouvel utilisateur
PUT    /api/users/123      → Met à jour l'utilisateur 123
DELETE /api/users/123      → Supprime l'utilisateur 123
```

### CRUD
**Create, Read, Update, Delete**
Les quatre opérations de base pour gérer des données.

Dans votre projet :
- **Create** : POST pour créer Users et Products
- **Read** : GET pour lire Users et Products
- **Update** : PUT/PATCH pour modifier
- **Delete** : DELETE pour supprimer

---

## 2. Architecture du Projet

### Structure Recommandée
```
src/
├── main/
│   ├── java/
│   │   └── com/yourname/letsplay/
│   │       ├── LetsPlayApplication.java
│   │       ├── model/
│   │       │   ├── User.java
│   │       │   └── Product.java
│   │       ├── repository/
│   │       │   ├── UserRepository.java
│   │       │   └── ProductRepository.java
│   │       ├── service/
│   │       │   ├── UserService.java
│   │       │   └── ProductService.java
│   │       ├── controller/
│   │       │   ├── UserController.java
│   │       │   └── ProductController.java
│   │       ├── security/
│   │       │   ├── SecurityConfig.java
│   │       │   ├── JwtTokenProvider.java
│   │       │   └── JwtAuthenticationFilter.java
│   │       ├── dto/
│   │       │   ├── LoginRequest.java
│   │       │   └── AuthResponse.java
│   │       └── exception/
│   │           ├── GlobalExceptionHandler.java
│   │           └── ResourceNotFoundException.java
│   └── resources/
│       └── application.properties
└── test/
```

### Pattern MVC (Model-View-Controller)

**Model (Entités)** : Représente vos données
```java
@Document(collection = "users")
public class User {
    @Id
    private String id;
    private String name;
    private String email;
    private String password;
    private String role;
}
```

**Repository** : Interface pour accéder aux données
```java
public interface UserRepository extends MongoRepository<User, String> {
    Optional<User> findByEmail(String email);
}
```

**Service** : Logique métier
```java
@Service
public class UserService {
    // Logique pour créer, modifier, supprimer users
}
```

**Controller** : Gère les requêtes HTTP
```java
@RestController
@RequestMapping("/api/users")
public class UserController {
    @GetMapping
    public List<User> getAllUsers() { ... }
}
```

---

## 3. Base de Données - Design

### Modèle User
```java
@Document(collection = "users")
public class User {
    @Id
    private String id;

    @Indexed(unique = true)
    private String email;

    private String name;
    private String password; // Hashé avec BCrypt

    @Field("role")
    private String role; // "admin" ou "user"

    private LocalDateTime createdAt;
}
```

### Modèle Product
```java
@Document(collection = "products")
public class Product {
    @Id
    private String id;

    private String name;
    private String description;
    private Double price;

    @DBRef
    private String userId; // Référence au propriétaire

    private LocalDateTime createdAt;
}
```

### Relation User → Products
- Un User possède plusieurs Products
- Dans MongoDB, on stocke l'`userId` dans chaque Product
- Alternative : utiliser `@DBRef` pour une vraie référence

---

## 4. Authentification et Autorisation

### Différence Authentication vs Authorization

**Authentication (Authentification)** : "Qui êtes-vous ?"
- Vérifier l'identité de l'utilisateur
- Login avec email/password
- Retourner un token JWT

**Authorization (Autorisation)** : "Que pouvez-vous faire ?"
- Vérifier les permissions
- Contrôle basé sur les rôles (admin vs user)
- Protéger certaines routes

### Token JWT (JSON Web Token)

**Comment ça marche ?**
1. User se connecte avec email/password
2. Serveur vérifie les credentials
3. Serveur génère un JWT signé
4. Client stocke le token
5. Client envoie le token dans chaque requête : `Authorization: Bearer <token>`
6. Serveur vérifie et décode le token

**Structure d'un JWT :**
```
Header.Payload.Signature
```

Exemple de payload :
```json
{
  "sub": "user@example.com",
  "role": "admin",
  "exp": 1735689600
}
```

### Spring Security

**Configuration de base :**
```java
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) {
        http
            .csrf().disable()
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/products").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated()
            )
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
```

**Points importants :**
- `/api/auth/login` et `/api/auth/register` sont publics
- `GET /api/products` est accessible sans authentification
- Les autres endpoints nécessitent un token JWT
- Les routes `/api/admin/**` nécessitent le rôle ADMIN

---

## 5. Sécurité - Best Practices

### 1. Hash et Salt des Passwords

**Pourquoi ?**
- Ne JAMAIS stocker les mots de passe en clair
- Si la DB est compromise, les passwords restent protégés

**Comment avec Spring Security :**
```java
@Bean
public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
}

// Lors de la création d'un user
String hashedPassword = passwordEncoder.encode(plainPassword);
user.setPassword(hashedPassword);
```

**BCrypt** ajoute automatiquement un "salt" aléatoire pour chaque password.

### 2. Validation des Inputs

**Pourquoi ?**
- Prévenir les injections MongoDB
- Assurer l'intégrité des données

**Comment :**
```java
public class UserDto {
    @NotBlank(message = "Name is required")
    @Size(min = 2, max = 50)
    private String name;

    @Email(message = "Email should be valid")
    @NotBlank
    private String email;

    @NotBlank
    @Size(min = 8, message = "Password must be at least 8 characters")
    private String password;
}
```

Utiliser `@Valid` dans le controller :
```java
@PostMapping("/register")
public ResponseEntity<?> register(@Valid @RequestBody UserDto userDto) {
    // Si validation échoue, Spring retourne automatiquement 400
}
```

### 3. Protéger les Données Sensibles

**DTO (Data Transfer Object)** pour ne pas exposer le password :
```java
public class UserResponse {
    private String id;
    private String name;
    private String email;
    private String role;
    // PAS de password !
}
```

Ou utiliser `@JsonIgnore` :
```java
@JsonIgnore
private String password;
```

### 4. HTTPS

En production, toujours utiliser HTTPS pour chiffrer les communications.

---

## 6. Gestion des Erreurs

### Objectif : Aucune erreur 5XX

**Erreurs 5XX** = Erreurs serveur (bugs non gérés)
**Erreurs 4XX** = Erreurs client (requête invalide, non autorisé, etc.)

### Global Exception Handler

```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<?> handleResourceNotFound(ResourceNotFoundException ex) {
        ErrorResponse error = new ErrorResponse(
            HttpStatus.NOT_FOUND.value(),
            ex.getMessage(),
            LocalDateTime.now()
        );
        return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> handleValidationErrors(MethodArgumentNotValidException ex) {
        List<String> errors = ex.getBindingResult()
            .getFieldErrors()
            .stream()
            .map(FieldError::getDefaultMessage)
            .collect(Collectors.toList());

        return new ResponseEntity<>(errors, HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> handleGenericException(Exception ex) {
        // Log l'erreur pour debugging
        logger.error("Unexpected error", ex);

        ErrorResponse error = new ErrorResponse(
            HttpStatus.INTERNAL_SERVER_ERROR.value(),
            "An unexpected error occurred",
            LocalDateTime.now()
        );
        return new ResponseEntity<>(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
```

### Codes HTTP à utiliser

- `200 OK` : Succès
- `201 Created` : Ressource créée
- `204 No Content` : Succès sans corps de réponse (DELETE)
- `400 Bad Request` : Données invalides
- `401 Unauthorized` : Non authentifié
- `403 Forbidden` : Non autorisé (authentifié mais pas les droits)
- `404 Not Found` : Ressource inexistante
- `409 Conflict` : Email déjà utilisé, etc.

---

## 7. Concepts Bonus

### CORS (Cross-Origin Resource Sharing)

**Problème :** Votre frontend (ex: React sur localhost:3000) ne peut pas appeler votre backend (localhost:8080) par défaut pour des raisons de sécurité.

**Solution :**
```java
@Configuration
public class CorsConfig {
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/api/**")
                    .allowedOrigins("http://localhost:3000")
                    .allowedMethods("GET", "POST", "PUT", "DELETE")
                    .allowedHeaders("*")
                    .allowCredentials(true);
            }
        };
    }
}
```

### Rate Limiting

**Problème :** Un attaquant pourrait essayer 1000 mots de passe par seconde.

**Solution :** Limiter le nombre de requêtes par IP/utilisateur.

**Exemple avec Bucket4j :**
```java
// Limiter à 5 tentatives de login par minute
@RateLimiter(name = "loginLimiter")
@PostMapping("/login")
public ResponseEntity<?> login(@RequestBody LoginRequest request) {
    // ...
}
```

---

## 8. Étapes de Développement Recommandées

### Étape 1 : Initialisation
1. Aller sur https://start.spring.io/
2. Sélectionner :
   - Project : Maven
   - Language : Java
   - Spring Boot : 3.2.x (dernière version stable)
   - Dependencies : Spring Web, Spring Data MongoDB, Spring Security, Validation
3. Générer et importer dans votre IDE

### Étape 2 : Configuration MongoDB
Dans `application.properties` :
```properties
spring.data.mongodb.uri=mongodb://localhost:27017/letsplay
spring.data.mongodb.database=letsplay

# JWT Configuration
jwt.secret=YourSecretKeyHere
jwt.expiration=86400000
```

### Étape 3 : Créer les Modèles
- User.java
- Product.java

### Étape 4 : Créer les Repositories
- UserRepository.java
- ProductRepository.java

### Étape 5 : Implémenter la Sécurité
- JWT Token Provider
- Security Config
- Authentication Filter

### Étape 6 : Créer les Services
- UserService
- ProductService
- AuthService

### Étape 7 : Créer les Controllers
- AuthController (login, register)
- UserController (CRUD users)
- ProductController (CRUD products)

### Étape 8 : Gestion des Erreurs
- GlobalExceptionHandler
- Custom Exceptions

### Étape 9 : Tests
- Tester avec Postman ou Insomnia
- Vérifier tous les cas d'erreur

---

## 9. Exemples de Requêtes API

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepass123",
  "role": "user"
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "securepass123"
}
```

Response :
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "type": "Bearer",
  "email": "john@example.com",
  "role": "user"
}
```

### Create Product (avec authentification)
```http
POST /api/products
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Laptop",
  "description": "Gaming laptop",
  "price": 1299.99
}
```

### Get Products (public)
```http
GET /api/products
```

---

## 10. Checklist Finale

Avant de soumettre votre projet :

- [ ] Toutes les routes CRUD fonctionnent pour Users et Products
- [ ] L'authentification JWT fonctionne
- [ ] Les rôles admin/user sont correctement implémentés
- [ ] GET /api/products est accessible sans authentification
- [ ] Les autres routes nécessitent un token
- [ ] Les passwords sont hashés avec BCrypt
- [ ] Aucune erreur 5XX n'est retournée
- [ ] Les erreurs sont gérées avec des messages clairs
- [ ] Les données sensibles ne sont pas exposées dans les réponses
- [ ] La validation des inputs fonctionne
- [ ] MongoDB injection est prévenue
- [ ] (Bonus) CORS est configuré
- [ ] (Bonus) Rate limiting est implémenté

---

## Ressources Supplémentaires

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [Spring Security Documentation](https://spring.io/projects/spring-security)
- [MongoDB with Spring Data](https://spring.io/projects/spring-data-mongodb)
- [JWT.io](https://jwt.io/) - Pour décoder et comprendre les JWT
- [Baeldung Spring Tutorials](https://www.baeldung.com/spring-tutorial) - Excellents tutoriels
- [REST API Best Practices](https://restfulapi.net/)

Bon courage !
