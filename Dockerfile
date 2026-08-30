# Stage 1: Build the JAR
FROM eclipse-temurin:21-jdk AS builder

WORKDIR /app

COPY pom.xml .
COPY .mvn .mvn
COPY mvnw .
RUN chmod +x mvnw
# Download dependencies first (cached layer)
RUN ./mvnw dependency:resolve -B -q || true

COPY src ./src
RUN ./mvnw package -DskipTests -B -q

# Stage 2: Run
FROM eclipse-temurin:21-jre

WORKDIR /app

COPY --from=builder /app/target/*.jar app.jar

EXPOSE 8081

ENTRYPOINT java -Dspring.mongodb.uri=${MONGODB_URI:-mongodb://mongo:27017/SALON} -jar app.jar
