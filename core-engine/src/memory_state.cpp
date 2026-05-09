#include "memory_state.h"
#include <sstream>

MemoryManager::MemoryManager() {
    reset();
}

void MemoryManager::reset() {
    memory_map.clear();
    stack_pointer = 1024; // Stack starts at high addresses
    heap_pointer = 0;    // Heap starts at low addresses
}

void MemoryManager::set_memory(uint32_t addr, int32_t val, std::string name, std::string type) {
    MemoryCell cell = {addr, val, name, type, true};
    memory_map[addr] = cell;
}

// A simple manual JSON string builder 
// (In a real app, we'd use a library, but this keeps your binary lightweight)
std::string MemoryManager::serialize_state() {
    std::stringstream ss;
    ss << "{ \"cells\": [";
    
    bool first = true;
    for (auto const& [addr, cell] : memory_map) {
        if (!first) ss << ",";
        ss << "{"
           << "\"address\":" << cell.address << ","
           << "\"value\":" << cell.value << ","
           << "\"label\":\"" << cell.label << "\","
           << "\"type\":\"" << cell.type << "\""
           << "}";
        first = false;
    }
    
    ss << "]}";
    return ss.str();
}

// Look through RAM to find a variable's address by its name
uint32_t MemoryManager::get_address_by_name(std::string name) {
    for (auto const& [addr, cell] : memory_map) {
        if (cell.label == name) {
            return addr;
        }
    }
    return 0; // Return 0 if not found (like a NULL pointer)
}