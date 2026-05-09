#ifndef CPU_REGISTERS_H
#define CPU_REGISTERS_H

#include <string>
#include <map>
#include <cstdint>

class CpuRegisters {
private:
    std::map<std::string, int32_t> registers;
    uint32_t pc; // Program Counter (tracks current execution address)

public:
    CpuRegisters();
    
    // Core CPU Actions
    void set_register(std::string reg_name, int32_t value);
    int32_t get_register(std::string reg_name);
    
    void set_pc(uint32_t address);
    void advance_pc();
    
    void reset();
    std::string serialize_state(); // To send to the React Frontend
};

#endif