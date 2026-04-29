#!/bin/bash

# CryptoMind Matrix (CMM) - VPS Deployment Script

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}=================================================${NC}"
echo -e "${BLUE}   CryptoMind Matrix (CMM) - VPS Setup Script    ${NC}"
echo -e "${BLUE}=================================================${NC}"

# 1. Update System
echo -e "\n${GREEN}[1/5] Updating system packages...${NC}"
sudo apt-get update && sudo apt-get upgrade -y
if [ $? -ne 0 ]; then
    echo -e "${RED}Error updating system. Please check your internet connection.${NC}"
    exit 1
fi

# 2. Install Python and dependencies
echo -e "\n${GREEN}[2/5] Installing Python 3 and venv...${NC}"
sudo apt-get install -y python3 python3-pip python3-venv
if [ $? -ne 0 ]; then
    echo -e "${RED}Error installing Python. Exiting.${NC}"
    exit 1
fi

# 3. Create Virtual Environment
echo -e "\n${GREEN}[3/5] Setting up virtual environment...${NC}"
if [ ! -d "venv" ]; then
    python3 -m venv venv
    echo "Virtual environment created."
else
    echo "Virtual environment already exists."
fi

# Activate venv
source venv/bin/activate

# 4. Install Project Dependencies
echo -e "\n${GREEN}[4/5] Installing project dependencies...${NC}"
if [ -f "code/cmm_system/requirements.txt" ]; then
    pip install -r code/cmm_system/requirements.txt
    echo "Dependencies installed successfully."
else
    echo -e "${RED}Warning: code/cmm_system/requirements.txt not found!${NC}"
    echo "Installing basic dependencies manually..."
    pip install numpy cryptography pandas flask
fi

# 5. Setup Complete
echo -e "\n${GREEN}[5/5] Setup Complete!${NC}"
echo -e "${BLUE}=================================================${NC}"
echo -e "To run the system, use the following commands:"
echo -e "1. Activate environment: ${GREEN}source venv/bin/activate${NC}"
echo -e "2. Run Demo: ${GREEN}python3 cmm_demo.py${NC}"
echo -e "3. Run Full System: ${GREEN}python3 run_system_example.py${NC}"
echo -e "${BLUE}=================================================${NC}"

# Ask to run demo now
read -p "Do you want to run the demo now? (y/n): " run_demo
if [[ $run_demo =~ ^[Yy]$ ]]; then
    python3 cmm_demo.py
fi
