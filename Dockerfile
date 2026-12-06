# ============================================
# Stage 1: Build the project with Maven
# ============================================
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app

# Copy the Maven file and the source code
COPY pom.xml .
COPY src ./src

# Build the jar file (skip tests to build faster)
RUN mvn -q clean package -DskipTests

# ============================================
# Stage 2: Run the application
# ============================================
FROM eclipse-temurin:17-jre
WORKDIR /app

# Copy the jar built in Stage 1
COPY --from=build /app/target/*.jar app.jar

# Port used by the app (Render sets PORT automatically)
EXPOSE 8080

# Start the Spring Boot application
ENTRYPOINT ["java","-jar","app.jar"]