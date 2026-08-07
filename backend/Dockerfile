# Goal: build and run the Go backend API in a single container

# Use the official Go image as the build/runtime environment
FROM golang:1.26

# Set the working directory inside the container
WORKDIR /app

# Copy only dependency files first (better layer caching —
# dependencies only get re-downloaded if go.mod/go.sum change)
COPY go.mod go.sum ./
RUN go mod download

# Copy the rest of the source code
COPY . .

# Build the Go binary
# CGO_ENABLED=0 -> produces a statically linked binary (no C dependencies),
# which is simpler and more portable to run inside containers
RUN CGO_ENABLED=0 go build -o backend .

# Document the port the backend listens on
EXPOSE 8080

# Run the compiled binary when the container starts
CMD ["./backend"]