#ifndef PARSER_H
#define PARSER_H

#include <string>
#include <vector>
#include "memory_state.h"
#include "cpu_registers.h"

enum class TokenType {
    KEYWORD,    // int, char, void
    IDENTIFIER, // x, myVar, counter
    NUMBER,     // 10, 42
    OPERATOR,   // =, +, -, &
    SEMICOLON,  // ;
    UNKNOWN
};

struct Token {
    TokenType type;
    std::string value;
};

class Parser {
public:
    // Takes raw code and the MemoryManager instance to update state
    static void execute_line(std::string line, MemoryManager& vm, CpuRegisters& cpu);
private:
    // Helper to turn a string into a list of Tokens
    static std::vector<Token> tokenize(std::string line);
};

#endif