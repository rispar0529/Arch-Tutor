#include "parser.h"
#include <sstream>
#include <iostream>
#include <regex>

std::vector<Token> Parser::tokenize(std::string line) {
    std::vector<Token> tokens;
    std::stringstream ss(line);
    std::string word;

    while (ss >> word) {
        // Remove trailing semicolon if present
        if (word.back() == ';') {
            std::string clean_word = word.substr(0, word.size() - 1);
            if (!clean_word.empty()) {
                // Determine type for the word before the semicolon
                if (clean_word == "int" || clean_word == "char") 
                    tokens.push_back({TokenType::KEYWORD, clean_word});
                else if (std::isdigit(clean_word[0]))
                    tokens.push_back({TokenType::NUMBER, clean_word});
                else if (clean_word == "=")
                    tokens.push_back({TokenType::OPERATOR, clean_word});
                else
                    tokens.push_back({TokenType::IDENTIFIER, clean_word});
            }
            tokens.push_back({TokenType::SEMICOLON, ";"});
        } else {
            if (word == "int" || word == "char") 
                tokens.push_back({TokenType::KEYWORD, word});
            else if (word == "=" || word == "&" || word == "*")
                tokens.push_back({TokenType::OPERATOR, word});
            else if (std::isdigit(word[0]))
                tokens.push_back({TokenType::NUMBER, word});
            else
                tokens.push_back({TokenType::IDENTIFIER, word});
        }
    }
    return tokens;
}

void Parser::execute_line(std::string raw_code, MemoryManager& vm, CpuRegisters& cpu) {
    vm.reset();
    cpu.reset(); // Reset the CPU on every run
    
    static uint32_t next_addr = 0x100;
    next_addr = 0x100;

    std::stringstream ss(raw_code);
    std::string single_statement;
    
    while (std::getline(ss, single_statement, ';')) {
        if (single_statement.empty() || single_statement.find_first_not_of(" \t\n\v\f\r") == std::string::npos) continue;

        std::vector<Token> tokens = tokenize(single_statement + " ;");
        
        // Every time we read a line of code, the Program Counter moves forward
        cpu.advance_pc(); 

        // Pattern 1: Basic Variable -> "int x = 10 ;"
        if (tokens.size() >= 5 && tokens[0].type == TokenType::KEYWORD && tokens[2].value == "=" && tokens[3].type == TokenType::NUMBER) {
            std::string var_name = tokens[1].value;
            int32_t val = std::stoi(tokens[3].value);
            
            // --- LOAD-STORE ARCHITECTURE SIMULATION ---
            // 1. CPU loads the raw number into the RAX register
            cpu.set_register("RAX", val);
            
            // 2. CPU takes the value FROM the RAX register and stores it in RAM
            vm.set_memory(next_addr, cpu.get_register("RAX"), var_name, "stack");
            next_addr += 4;
            continue;
        }

        // Pattern 2: Pointers -> "int * p = & x ;"
        if (tokens.size() >= 7 && tokens[1].value == "*" && tokens[4].value == "&") {
            std::string pointer_name = tokens[2].value;
            std::string target_var_name = tokens[5].value;
            
            // 1. CPU finds the address and loads it into the RBX register
            uint32_t target_address = vm.get_address_by_name(target_var_name);
            cpu.set_register("RBX", target_address);
            
            // 2. CPU stores the value of RBX into RAM as a pointer
            vm.set_memory(next_addr, cpu.get_register("RBX"), pointer_name, "stack");
            next_addr += 8;
            continue;
        }
    }
}