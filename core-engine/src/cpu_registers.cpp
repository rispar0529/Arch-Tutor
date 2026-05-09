#include "cpu_registers.h"
#include <sstream>

CpuRegisters::CpuRegisters() {
    reset();
}

void CpuRegisters::reset() {
    // Zero out the General Purpose Registers
    registers["RAX"] = 0; // Accumulator (used for math)
    registers["RBX"] = 0; // Base register
    registers["RCX"] = 0; // Counter register
    registers["RDX"] = 0; // Data register
    
    // Standard starting address for the Text Segment (executable code) in Linux
    pc = 0x08048000; 
}

void CpuRegisters::set_register(std::string reg_name, int32_t value) {
    registers[reg_name] = value;
}

int32_t CpuRegisters::get_register(std::string reg_name) {
    return registers[reg_name];
}

void CpuRegisters::set_pc(uint32_t address) {
    pc = address;
}

void CpuRegisters::advance_pc() {
    pc += 4; // Move forward 4 bytes to the next instruction
}

// Package the CPU state into JSON so our UI can draw it
std::string CpuRegisters::serialize_state() {
    std::stringstream ss;
    ss << "{";
    ss << "\"PC\": " << pc << ", ";
    ss << "\"RAX\": " << registers["RAX"] << ", ";
    ss << "\"RBX\": " << registers["RBX"] << ", ";
    ss << "\"RCX\": " << registers["RCX"] << ", ";
    ss << "\"RDX\": " << registers["RDX"];
    ss << "}";
    return ss.str();
}