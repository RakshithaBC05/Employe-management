package com.example.ems.service;

import com.example.ems.dto.EmployeeDTO;

import java.math.BigDecimal;
import java.util.List;

public interface EmployeeService {
    EmployeeDTO addEmployee(EmployeeDTO dto);
    List<EmployeeDTO> getAllEmployees();
    EmployeeDTO getEmployeeById(Integer empNo);
    EmployeeDTO updateEmployee(Integer empNo, EmployeeDTO dto);
    void deleteEmployee(Integer empNo);

    List<EmployeeDTO> getByNamePrefix(String letter);
    List<EmployeeDTO> getByExperience(int years);
    List<EmployeeDTO> getBySalary(BigDecimal minSalary);
}
