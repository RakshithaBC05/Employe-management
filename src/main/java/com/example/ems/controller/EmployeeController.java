package com.example.ems.controller;

import com.example.ems.dto.EmployeeDTO;
import com.example.ems.service.EmployeeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/v1/employees")
@CrossOrigin
public class EmployeeController {

    private final EmployeeService service;

    public EmployeeController(EmployeeService service) {
        this.service = service;
    }

    // EmpAdd -> 201
    @PostMapping
    public ResponseEntity<EmployeeDTO> add(@Valid @RequestBody EmployeeDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.addEmployee(dto));
    }

    // EmpDisplay -> 200
    @GetMapping
    public ResponseEntity<List<EmployeeDTO>> getAll() {
        return ResponseEntity.ok(service.getAllEmployees());
    }

    // EmpGetById -> 200
    @GetMapping("/{empNo}")
    public ResponseEntity<EmployeeDTO> getById(@PathVariable Integer empNo) {
        return ResponseEntity.ok(service.getEmployeeById(empNo));
    }

    // EmpUpdate -> 200
    @PutMapping("/{empNo}")
    public ResponseEntity<EmployeeDTO> update(@PathVariable Integer empNo,
                                              @Valid @RequestBody EmployeeDTO dto) {
        return ResponseEntity.ok(service.updateEmployee(empNo, dto));
    }

    // EmpDelete -> 204
    @DeleteMapping("/{empNo}")
    public ResponseEntity<Void> delete(@PathVariable Integer empNo) {
        service.deleteEmployee(empNo);
        return ResponseEntity.noContent().build();
    }

    // Rep: Prefix
    @GetMapping("/reports/prefix")
    public ResponseEntity<List<EmployeeDTO>> byPrefix(@RequestParam String letter) {
        return ResponseEntity.ok(service.getByNamePrefix(letter));
    }

    // Rep: Service (experience)
    @GetMapping("/reports/experience")
    public ResponseEntity<List<EmployeeDTO>> byExperience(@RequestParam int years) {
        return ResponseEntity.ok(service.getByExperience(years));
    }

    // Rep: Salary
    @GetMapping("/reports/salary")
    public ResponseEntity<List<EmployeeDTO>> bySalary(@RequestParam BigDecimal minSalary) {
        return ResponseEntity.ok(service.getBySalary(minSalary));
    }
}
