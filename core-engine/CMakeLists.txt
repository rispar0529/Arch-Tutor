cmake_minimum_required(VERSION 3.10)
project(ArchTutorCore)

# Enforce C++17
set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED True)

include_directories(include)

# Compile the engine
add_executable(arch_engine 
    src/main.cpp 
    src/memory_state.cpp 
    src/parser.cpp
    src/cpu_registers.cpp
)