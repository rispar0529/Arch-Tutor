#ifndef MEMORY_STATE_H
#define MEMORY_STATE_H

#include <cstdint>
#include <vector>
#include <string>
#include <map>

// Represents a single "slot" in our virtual memory
struct MemoryCell {
    uint32_t address;
    int32_t value;
    std::string label;  // Variable name (e.g., "x", "ptr")
    std::string type;   // "stack", "heap", or "register"
    bool is_allocated;
};

class MemoryManager {
private:
    // We simulate 1KB of memory for the sandbox
    static const int MEMORY_SIZE = 1024;
    std::map<uint32_t, MemoryCell> memory_map;
    
    uint32_t stack_pointer;
    uint32_t heap_pointer;

public:
    MemoryManager();

    // Core Actions
    void set_memory(uint32_t addr, int32_t val, std::string name, std::string type);
    void free_heap(uint32_t addr);
    
    // Add this right below your set_memory function
    uint32_t get_address_by_name(std::string name);
    // Converts the current RAM state into a JSON string for the Frontend
    std::string serialize_state();
    
    // Reset the sandbox
    void reset();
};

#endif