#include <iostream>
#include <sys/socket.h>
#include <netinet/in.h>
#include <unistd.h>
#include <cstring>
#include "parser.h"
#include "memory_state.h" 
#include "cpu_registers.h"

#define PORT 8080

int main() {
    int server_fd, new_socket;
    struct sockaddr_in address;
    int opt = 1;
    int addrlen = sizeof(address);

    // Initialize our Virtual Memory Manager
    MemoryManager vm;
    CpuRegisters cpu;

    if ((server_fd = socket(AF_INET, SOCK_STREAM, 0)) == 0) {
        perror("socket failed");
        exit(EXIT_FAILURE);
    }

    if (setsockopt(server_fd, SOL_SOCKET, SO_REUSEADDR | SO_REUSEPORT, &opt, sizeof(opt))) {
        perror("setsockopt");
        exit(EXIT_FAILURE);
    }
    
    address.sin_family = AF_INET;
    address.sin_addr.s_addr = INADDR_ANY;
    address.sin_port = htons(PORT);

    if (bind(server_fd, (struct sockaddr *)&address, sizeof(address)) < 0) {
        perror("bind failed");
        exit(EXIT_FAILURE);
    }

    if (listen(server_fd, 3) < 0) {
        perror("listen");
        exit(EXIT_FAILURE);
    }

    std::cout << "[ArchTutor Engine] Core Integrated. Waiting for instructions..." << std::endl;

    while (true) {
        if ((new_socket = accept(server_fd, (struct sockaddr *)&address, (socklen_t*)&addrlen)) < 0) {
            perror("accept");
            continue;
        }

        char buffer[2048] = {0};
        read(new_socket, buffer, 2048);
        
        // --- LOGIC START ---
        // For now, let's simulate a memory change every time we get a "ping"
        // We will eventually replace this with the actual Parser.
        std::string raw_code(buffer);
        
        // Pass the CPU to the parser
        Parser::execute_line(raw_code, vm, cpu);

        // Combine both states into one massive "System State" JSON object
        std::string json_response = "{";
        json_response += "\"memory\": " + vm.serialize_state() + ",";
        json_response += "\"cpu\": " + cpu.serialize_state();
        json_response += "}";
        // --- LOGIC END ---

        // Send the JSON back to the sender (the Bridge Server or Terminal)
        send(new_socket, json_response.c_str(), json_response.length(), 0);
        std::cout << "-> State synchronized with client." << std::endl;
        
        close(new_socket);
    }

    return 0;
}