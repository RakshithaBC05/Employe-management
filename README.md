# Employee Management System – Spring Boot REST API + Bootstrap 5 Frontend

4-layer architecture: **REST Controller → Service → Spring Data JPA Repository → MySQL**
Frontend: HTML5 + Bootstrap 5 + Vanilla JS (`fetch`) served from `src/main/resources/static/`.

## Prerequisites
- JDK 17+, Maven 3.8+, MySQL 8 running on `localhost:3306`

## Run
1. (Optional) `mysql -u root -p < sql/schema.sql` – otherwise the DB `employee_db` and table `Employee` are auto-created by Hibernate.
2. Set credentials if not `root/root` (edit `application.properties` or use env vars):
   `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`
3. `mvn spring-boot:run`
4. Open **http://localhost:8080/** (UI). API base: `http://localhost:8080/api/v1/employees`

## Endpoints
| Operation | Method | Path | Input | Output | Status |
|---|---|---|---|---|---|
| EmpAdd | POST | /api/v1/employees | Body: EmployeeDTO | EmployeeDTO (empNo auto-generated) | 201 |
| EmpDisplay | GET | /api/v1/employees | – | List<EmployeeDTO> | 200 |
| EmpGetById | GET | /api/v1/employees/{empNo} | Path | EmployeeDTO | 200 / 404 |
| EmpUpdate | PUT | /api/v1/employees/{empNo} | Path + Body | EmployeeDTO | 200 / 404 |
| EmpDelete | DELETE | /api/v1/employees/{empNo} | Path | – | 204 / 404 |
| Rep: Prefix | GET | /api/v1/employees/reports/prefix?letter=A | Query | List<EmployeeDTO> | 200 |
| Rep: Service | GET | /api/v1/employees/reports/experience?years=5 | Query | List<EmployeeDTO> | 200 |
| Rep: Salary | GET | /api/v1/employees/reports/salary?minSalary=50000 | Query | List<EmployeeDTO> | 200 |

Sample body (do **not** send `empNo`; the DB generates it):
```json
{ "empName": "Rahul Sharma", "doj": "2020-05-18", "gender": "Male", "bsalary": 45000.50 }
```
Errors return JSON: `{ timestamp, status, error, message, fieldErrors }` with 400 (validation) or 404 (not found).

## Validations
Name: letters (A-Z, a-z) and spaces only, blocked while typing (JS event listeners) and re-checked in the API. Gender: radio buttons.
Non-blank name, non-future DoJ, non-blank gender, salary > 0 (Bean Validation on DTO + Entity, plus Service checks and client-side form checks).

## Postman
Import `postman/Employee-Management.postman_collection.json`, then run the collection in order. Request 1 saves the generated `empNo` to a collection variable used by the rest. Includes tests for 200/201/204/400/404.

## Notes
- `Empno` is INT in SQL, so the ID type is `Integer` in Entity, DTO and `JpaRepository<Employee, Integer>`.
- Experience report: `cutoffDate = LocalDate.now().minusYears(years)`, using `findByDojBefore(cutoffDate)`.
- Screenshots for submission: take them of the UI, Postman runs and MySQL `SELECT * FROM Employee;`.



<img width="1917" height="917" alt="Screenshot 2026-12-06 191842" src="https://github.com/user-attachments/assets/0d8939ff-8876-4c52-b03b-dcfbb760ef10" />



<img width="1917" height="897" alt="Screenshot 2026-12-06 192050" src="https://github.com/user-attachments/assets/f7766ed5-c8ab-42e4-90b7-53f27a5f156f" />

<img width="1917" height="912" alt="Screenshot 2026-12-06 192106" src="https://github.com/user-attachments/assets/9ba49025-376e-4117-9d0e-68fad2a7ccc4" />

<img width="1917" height="906" alt="Screenshot 2026-12-06 192207" src="https://github.com/user-attachments/assets/ed054a9f-8db2-4cd9-9fd9-eed149e07a8d" />


<img width="1917" height="913" alt="Screenshot 2026-12-06 192143" src="https://github.com/user-attachments/assets/4b704907-391c-4527-85f8-ec83dc1eb28f" />






