package com.example.ems.service;

import com.example.ems.dto.EmployeeDTO;
import com.example.ems.exception.ResourceNotFoundException;
import com.example.ems.model.Employee;
import com.example.ems.repository.EmployeeRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class EmployeeServiceImpl implements EmployeeService {

    private final EmployeeRepository repository;

    public EmployeeServiceImpl(EmployeeRepository repository) {
        this.repository = repository;
    }

    @Override
    public EmployeeDTO addEmployee(EmployeeDTO dto) {
        validate(dto);
        Employee e = new Employee();
        apply(e, dto);               // empNo left null -> auto-generated
        return toDto(repository.save(e));
    }

    @Override
    @Transactional(readOnly = true)
    public List<EmployeeDTO> getAllEmployees() {
        return repository.findAll().stream().map(this::toDto).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public EmployeeDTO getEmployeeById(Integer empNo) {
        return toDto(find(empNo));
    }

    @Override
    public EmployeeDTO updateEmployee(Integer empNo, EmployeeDTO dto) {
        validate(dto);
        Employee e = find(empNo);
        apply(e, dto);
        return toDto(repository.save(e));
    }

    @Override
    public void deleteEmployee(Integer empNo) {
        repository.delete(find(empNo));
    }

    @Override
    @Transactional(readOnly = true)
    public List<EmployeeDTO> getByNamePrefix(String letter) {
        if (letter == null || letter.isBlank()) {
            throw new IllegalArgumentException("Query parameter 'letter' must not be blank");
        }
        return repository.findByEmpNameStartingWithIgnoreCase(letter.trim())
                .stream().map(this::toDto).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<EmployeeDTO> getByExperience(int years) {
        if (years < 0) {
            throw new IllegalArgumentException("Query parameter 'years' must be 0 or greater");
        }
        LocalDate cutoffDate = LocalDate.now().minusYears(years);
        return repository.findByDojBefore(cutoffDate).stream().map(this::toDto).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<EmployeeDTO> getBySalary(BigDecimal minSalary) {
        if (minSalary == null || minSalary.signum() < 0) {
            throw new IllegalArgumentException("Query parameter 'minSalary' must be 0 or greater");
        }
        return repository.findByBsalaryGreaterThanEqual(minSalary).stream().map(this::toDto).toList();
    }

    // ---------- helpers ----------
    private Employee find(Integer empNo) {
        return repository.findById(empNo)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with empNo: " + empNo));
    }

    private void validate(EmployeeDTO dto) {
        if (dto.getEmpName() == null || dto.getEmpName().isBlank())
            throw new IllegalArgumentException("Employee name must not be blank");
        if (!dto.getEmpName().trim().matches("^[A-Za-z]+( [A-Za-z]+)*$"))
            throw new IllegalArgumentException("Employee name must contain only letters and spaces");
        if (dto.getDoj() == null || dto.getDoj().isAfter(LocalDate.now()))
            throw new IllegalArgumentException("Date of joining cannot be in the future");
        if (dto.getGender() == null || dto.getGender().isBlank())
            throw new IllegalArgumentException("Gender must not be blank");
        if (dto.getBsalary() == null || dto.getBsalary().signum() <= 0)
            throw new IllegalArgumentException("Basic salary must be greater than 0");
    }

    private void apply(Employee e, EmployeeDTO d) {
        e.setEmpName(d.getEmpName().trim());
        e.setDoj(d.getDoj());
        e.setGender(d.getGender().trim());
        e.setBsalary(d.getBsalary());
    }

    private EmployeeDTO toDto(Employee e) {
        EmployeeDTO d = new EmployeeDTO();
        d.setEmpNo(e.getEmpNo());
        d.setEmpName(e.getEmpName());
        d.setDoj(e.getDoj());
        d.setGender(e.getGender());
        d.setBsalary(e.getBsalary());
        return d;
    }
}
