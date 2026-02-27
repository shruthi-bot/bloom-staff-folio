/**
 * BACKEND REFERENCE: Django Views & SQL Procedures
 * 
 * This file serves as a reference for the Django backend implementation
 * and SQL database procedures needed to support this application.
 * 
 * ═══════════════════════════════════════════════════════════════════
 * 1. EMPLOYEE SEARCH (prcFetchEmpCount)
 * ═══════════════════════════════════════════════════════════════════
 * 
 * Django View (views.py):
 * ─────────────────────────
 * @api_view(['POST'])
 * def employee_search(request):
 *     """
 *     Advanced employee search with multiple filters.
 *     Calls stored procedure: prcFetchEmpCount
 *     """
 *     data = request.data
 *     params = {
 *         'EmployeeName': data.get('EmployeeName'),
 *         'EmployeeNo': data.get('EmployeeNo'),
 *         'CUserID': data.get('CUserID'),
 *         'ProjectExperience': data.get('ProjectExperience'),
 *         'GenderID': data.get('GenderID'),
 *         'OrganizationID': data.get('OrganizationID'),
 *         'ServiceLineID': data.get('ServiceLineID'),
 *         'BaseLocationID': data.get('BaseLocationID'),
 *         'IncludeInactive': data.get('IncludeInactive', False),
 *     }
 *     with connection.cursor() as cursor:
 *         cursor.execute("EXEC prcFetchEmpCount @EmployeeName=%s, @EmployeeNo=%s, "
 *                       "@CUserID=%s, @ProjectExperience=%s, @GenderID=%s, "
 *                       "@OrganizationID=%s, @ServiceLineID=%s, @BaseLocationID=%s, "
 *                       "@IncludeInactive=%s",
 *                       list(params.values()))
 *         columns = [col[0] for col in cursor.description]
 *         results = [dict(zip(columns, row)) for row in cursor.fetchall()]
 *     return JsonResponse(results, safe=False)
 * 
 * Django URL (urls.py):
 * ─────────────────────
 * path('employee-search', views.employee_search, name='employee_search'),
 * 
 * SQL Procedure:
 * ──────────────
 * CREATE PROCEDURE prcFetchEmpCount
 *     @EmployeeName NVARCHAR(100) = NULL,
 *     @EmployeeNo NVARCHAR(20) = NULL,
 *     @CUserID NVARCHAR(20) = NULL,
 *     @ProjectExperience NVARCHAR(50) = NULL,
 *     @GenderID INT = NULL,
 *     @OrganizationID INT = NULL,
 *     @ServiceLineID INT = NULL,
 *     @BaseLocationID INT = NULL,
 *     @IncludeInactive BIT = 0
 * AS
 * BEGIN
 *     SELECT e.EmployeeNo, e.CUserID, e.EmployeeName,
 *            e.GenderID, e.ServiceLineID, e.BaseLocationID,
 *            e.OrganizationID, e.EmployeeStatusID,
 *            r.RollOnDate, e.ProjectExperience
 *     FROM Employee e
 *     LEFT JOIN RollOn r ON e.EmployeeNo = r.EmployeeNo
 *     WHERE (@EmployeeName IS NULL OR e.EmployeeName LIKE '%' + @EmployeeName + '%')
 *       AND (@EmployeeNo IS NULL OR e.EmployeeNo = @EmployeeNo)
 *       AND (@CUserID IS NULL OR e.CUserID = @CUserID)
 *       AND (@ProjectExperience IS NULL OR e.ProjectExperience LIKE '%' + @ProjectExperience + '%')
 *       AND (@GenderID IS NULL OR e.GenderID = @GenderID)
 *       AND (@OrganizationID IS NULL OR e.OrganizationID = @OrganizationID)
 *       AND (@ServiceLineID IS NULL OR e.ServiceLineID = @ServiceLineID)
 *       AND (@BaseLocationID IS NULL OR e.BaseLocationID = @BaseLocationID)
 *       AND (@IncludeInactive = 1 OR e.EmployeeStatusID != 73)
 *     ORDER BY e.EmployeeName
 * END
 * 
 * 
 * ═══════════════════════════════════════════════════════════════════
 * 2. REPORTS
 * ═══════════════════════════════════════════════════════════════════
 * 
 * 2a. Employee Details Report
 * ───────────────────────────
 * Django View:
 * @api_view(['GET'])
 * def report_employee_details(request):
 *     search = request.GET.get('search', '')
 *     query = """
 *         SELECT e.EmployeeNo, e.CUserID, e.EmployeeName,
 *                e.GenderID, e.ServiceLineID, e.BaseLocationID,
 *                e.OrganizationID, e.ProductionLineID, e.EmployerID,
 *                e.EmployeeSourceID, e.EmployeeStatusID,
 *                r.RollOnDate, ro.RollOffDate, e.ProjectExperience
 *         FROM Employee e
 *         LEFT JOIN RollOn r ON e.EmployeeNo = r.EmployeeNo
 *         LEFT JOIN RollOff ro ON e.EmployeeNo = ro.EmployeeNo
 *         WHERE (@Search = '' OR e.EmployeeName LIKE '%' + @Search + '%'
 *                OR e.EmployeeNo = @Search OR e.CUserID = @Search)
 *         ORDER BY e.EmployeeName
 *     """
 *     # Execute and return results
 * 
 * URL: path('reports/employee-details', views.report_employee_details),
 * 
 * 
 * 2b. Roll On/Off Report
 * ──────────────────────
 * SQL Query:
 * SELECT e.EmployeeNo, e.CUserID, e.EmployeeName,
 *        'Roll On' AS Type, r.RollOnDate, NULL AS RollOffDate,
 *        r.ServiceLineID, r.BaseLocationID, NULL AS RollOffReasonID
 * FROM Employee e
 * JOIN RollOn r ON e.EmployeeNo = r.EmployeeNo
 * WHERE r.RollOnDate BETWEEN @FromDate AND @ToDate
 * UNION ALL
 * SELECT e.EmployeeNo, e.CUserID, e.EmployeeName,
 *        'Roll Off' AS Type, NULL, ro.RollOffDate,
 *        ro.ServiceLineID, ro.BaseLocationID, ro.RollOffReasonID
 * FROM Employee e
 * JOIN RollOff ro ON e.EmployeeNo = ro.EmployeeNo
 * WHERE ro.RollOffDate BETWEEN @FromDate AND @ToDate
 * ORDER BY COALESCE(RollOnDate, RollOffDate) DESC
 * 
 * URL: path('reports/rollon-rolloff', views.report_rollon_rolloff),
 * 
 * 
 * 2c. Certification Report
 * ────────────────────────
 * SQL Query:
 * SELECT e.EmployeeNo, e.CUserID, e.EmployeeName,
 *        c.CertificationAuthority, c.CertificationTitle,
 *        c.CertificationType, c.CertificationDate, c.Status
 * FROM Employee e
 * JOIN Certification c ON e.EmployeeNo = c.EmployeeNo
 * WHERE (@Search = '' OR e.EmployeeName LIKE '%' + @Search + '%'
 *        OR c.CertificationTitle LIKE '%' + @Search + '%')
 * ORDER BY c.CertificationDate DESC
 * 
 * URL: path('reports/certifications', views.report_certifications),
 * 
 * 
 * 2d. Training Report
 * ──────────────────
 * SQL Query:
 * SELECT e.EmployeeNo, e.CUserID, e.EmployeeName,
 *        t.CourseName, t.TrainingType, t.Faculty,
 *        t.StartDate, t.EndDate, t.TotalDuration,
 *        CASE WHEN t.IsImparted = 1 THEN 'Imparted' ELSE 'Attended' END AS Type
 * FROM Employee e
 * JOIN Training t ON e.EmployeeNo = t.EmployeeNo
 * WHERE (@Search = '' OR e.EmployeeName LIKE '%' + @Search + '%'
 *        OR t.CourseName LIKE '%' + @Search + '%')
 *   AND (@Type = 'all' OR 
 *        (@Type = 'attended' AND t.IsImparted = 0) OR
 *        (@Type = 'imparted' AND t.IsImparted = 1))
 * ORDER BY t.StartDate DESC
 * 
 * URL: path('reports/training', views.report_training),
 * 
 * 
 * 2e. Team Experience Report
 * ─────────────────────────
 * SQL Query:
 * SELECT e.EmployeeNo, e.CUserID, e.EmployeeName,
 *        tm.FromServiceLineID, tm.ToServiceLineID,
 *        tm.FromBaseLocationID, tm.ToBaseLocationID,
 *        tm.FromOrganizationID, tm.ToOrganizationID,
 *        tm.FromDate, tm.BillStartDate
 * FROM Employee e
 * JOIN TeamMovement tm ON e.EmployeeNo = tm.EmployeeNo
 * WHERE (@Search = '' OR e.EmployeeName LIKE '%' + @Search + '%'
 *        OR e.EmployeeNo = @Search)
 * ORDER BY tm.FromDate DESC
 * 
 * URL: path('reports/team-experience', views.report_team_experience),
 * 
 * 
 * ═══════════════════════════════════════════════════════════════════
 * 3. DASHBOARD
 * ═══════════════════════════════════════════════════════════════════
 * 
 * 3a. Dashboard Stats
 * ──────────────────
 * Django View:
 * @api_view(['GET'])
 * def dashboard_stats(request):
 *     with connection.cursor() as cursor:
 *         cursor.execute("""
 *             SELECT 
 *                 (SELECT COUNT(*) FROM Employee WHERE EmployeeStatusID = 72) AS totalEmployees,
 *                 (SELECT COUNT(*) FROM Certification) AS totalCertifications,
 *                 (SELECT COUNT(*) FROM RollOn WHERE MONTH(RollOnDate) = MONTH(GETDATE()) AND YEAR(RollOnDate) = YEAR(GETDATE())) AS rollOnThisMonth,
 *                 (SELECT COUNT(*) FROM RollOff WHERE MONTH(RollOffDate) = MONTH(GETDATE()) AND YEAR(RollOffDate) = YEAR(GETDATE())) AS rollOffThisMonth,
 *                 (SELECT COUNT(DISTINCT ServiceLineID) FROM Employee WHERE EmployeeStatusID = 72) AS activeProjects,
 *                 (SELECT COUNT(*) FROM Training WHERE MONTH(StartDate) = MONTH(GETDATE())) AS trainingSessions
 *         """)
 *         row = cursor.fetchone()
 *     return JsonResponse({
 *         'totalEmployees': row[0], 'totalCertifications': row[1],
 *         'rollOnThisMonth': row[2], 'rollOffThisMonth': row[3],
 *         'activeProjects': row[4], 'trainingSessions': row[5]
 *     })
 * 
 * URL: path('api/dashboard/stats', views.dashboard_stats),
 * 
 * 
 * 3b. Team Distribution
 * ────────────────────
 * SQL Query:
 * SELECT lv.LookUpValueName AS name, COUNT(*) AS count
 * FROM Employee e
 * JOIN LookUpValue lv ON e.ServiceLineID = lv.LookUpValueID
 * WHERE e.EmployeeStatusID = 72
 * GROUP BY lv.LookUpValueName
 * ORDER BY count DESC
 * 
 * URL: path('api/dashboard/team-distribution', views.dashboard_team_distribution),
 * 
 * 
 * 3c. Monthly Trends
 * ─────────────────
 * SQL Query:
 * SELECT FORMAT(dt.MonthDate, 'MMM') AS month,
 *        ISNULL(ro_count.cnt, 0) AS rollOn,
 *        ISNULL(rf_count.cnt, 0) AS rollOff
 * FROM (
 *     SELECT DATEADD(MONTH, -n, GETDATE()) AS MonthDate
 *     FROM (VALUES (0),(1),(2),(3),(4),(5)) AS t(n)
 * ) dt
 * LEFT JOIN (
 *     SELECT MONTH(RollOnDate) AS m, YEAR(RollOnDate) AS y, COUNT(*) AS cnt
 *     FROM RollOn GROUP BY MONTH(RollOnDate), YEAR(RollOnDate)
 * ) ro_count ON MONTH(dt.MonthDate) = ro_count.m AND YEAR(dt.MonthDate) = ro_count.y
 * LEFT JOIN (
 *     SELECT MONTH(RollOffDate) AS m, YEAR(RollOffDate) AS y, COUNT(*) AS cnt
 *     FROM RollOff GROUP BY MONTH(RollOffDate), YEAR(RollOffDate)
 * ) rf_count ON MONTH(dt.MonthDate) = rf_count.m AND YEAR(dt.MonthDate) = rf_count.y
 * ORDER BY dt.MonthDate
 * 
 * URL: path('api/dashboard/trends', views.dashboard_trends),
 * 
 * 
 * ═══════════════════════════════════════════════════════════════════
 * 4. ADMIN - LOOKUP VALUES CRUD
 * ═══════════════════════════════════════════════════════════════════
 * 
 * Django Views:
 * @api_view(['GET', 'POST'])
 * def admin_lookup_values(request):
 *     if request.method == 'GET':
 *         category_id = request.GET.get('categoryId')
 *         with connection.cursor() as cursor:
 *             cursor.execute("SELECT LookUpValueID, LookUpValueName FROM LookUpValue WHERE LookUpID = %s", [category_id])
 *             # Return results
 *     elif request.method == 'POST':
 *         data = request.data
 *         with connection.cursor() as cursor:
 *             cursor.execute("INSERT INTO LookUpValue (LookUpID, LookUpValueName) VALUES (%s, %s)",
 *                           [data['CategoryID'], data['LookUpValueName']])
 *         # Return success
 * 
 * @api_view(['PUT', 'DELETE'])
 * def admin_lookup_value_detail(request, pk):
 *     if request.method == 'PUT':
 *         with connection.cursor() as cursor:
 *             cursor.execute("UPDATE LookUpValue SET LookUpValueName = %s WHERE LookUpValueID = %s",
 *                           [request.data['LookUpValueName'], pk])
 *     elif request.method == 'DELETE':
 *         with connection.cursor() as cursor:
 *             cursor.execute("DELETE FROM LookUpValue WHERE LookUpValueID = %s", [pk])
 * 
 * URLs:
 * path('api/admin/lookup-values', views.admin_lookup_values),
 * path('api/admin/lookup-values/<int:pk>', views.admin_lookup_value_detail),
 * 
 * 
 * ═══════════════════════════════════════════════════════════════════
 * 5. ADMIN - EMPLOYEE DATA CRUD
 * ═══════════════════════════════════════════════════════════════════
 * 
 * Django Views:
 * @api_view(['GET'])
 * def admin_employees(request):
 *     search = request.GET.get('search', '')
 *     # SELECT * FROM Employee WHERE EmployeeName LIKE '%search%' OR EmployeeNo = search
 * 
 * @api_view(['PUT'])
 * def admin_employee_update(request, employee_no):
 *     data = request.data
 *     # UPDATE Employee SET EmployeeName=@Name, GenderID=@Gender, ... WHERE EmployeeNo=@No
 * 
 * URLs:
 * path('api/admin/employees', views.admin_employees),
 * path('api/admin/employees/<str:employee_no>', views.admin_employee_update),
 * 
 * 
 * ═══════════════════════════════════════════════════════════════════
 * 6. DATABASE TABLES REFERENCE
 * ═══════════════════════════════════════════════════════════════════
 * 
 * -- Employee table
 * CREATE TABLE Employee (
 *     EmployeeNo NVARCHAR(20) PRIMARY KEY,
 *     CUserID NVARCHAR(20),
 *     EmployeeName NVARCHAR(100) NOT NULL,
 *     GenderID INT REFERENCES LookUpValue(LookUpValueID),
 *     ServiceLineID INT REFERENCES LookUpValue(LookUpValueID),
 *     BaseLocationID INT REFERENCES LookUpValue(LookUpValueID),
 *     OrganizationID INT REFERENCES LookUpValue(LookUpValueID),
 *     ProductionLineID INT REFERENCES LookUpValue(LookUpValueID),
 *     EmployerID INT REFERENCES LookUpValue(LookUpValueID),
 *     EmployeeSourceID INT REFERENCES LookUpValue(LookUpValueID),
 *     EmployeeStatusID INT REFERENCES LookUpValue(LookUpValueID),
 *     ProjectExperience NVARCHAR(50),
 *     CreatedDate DATETIME DEFAULT GETDATE(),
 *     ModifiedDate DATETIME
 * )
 * 
 * -- LookUp tables
 * CREATE TABLE LookUp (
 *     LookUpID INT PRIMARY KEY IDENTITY,
 *     LookUpName NVARCHAR(100) NOT NULL
 * )
 * 
 * CREATE TABLE LookUpValue (
 *     LookUpValueID INT PRIMARY KEY IDENTITY,
 *     LookUpID INT REFERENCES LookUp(LookUpID),
 *     LookUpValueName NVARCHAR(100) NOT NULL
 * )
 * 
 * -- RollOn table
 * CREATE TABLE RollOn (
 *     RollOnID INT PRIMARY KEY IDENTITY,
 *     EmployeeNo NVARCHAR(20) REFERENCES Employee(EmployeeNo),
 *     RollOnDate DATE,
 *     ServiceLineID INT,
 *     BaseLocationID INT,
 *     OrganizationID INT,
 *     ProductionLineID INT,
 *     EmployerID INT,
 *     EmployeeSourceID INT,
 *     GenderID INT,
 *     CUserID NVARCHAR(20),
 *     TcsSmartCardNo NVARCHAR(50),
 *     Sl_No NVARCHAR(20),
 *     RollOnDocPath NVARCHAR(500),
 *     ODCAccessEnabledDt DATE,
 *     NWAccessEnabledDt DATE,
 *     EnteredBy NVARCHAR(20),
 *     EnteredDate DATETIME DEFAULT GETDATE()
 * )
 * 
 * -- RollOff table
 * CREATE TABLE RollOff (
 *     RollOffID INT PRIMARY KEY IDENTITY,
 *     EmployeeNo NVARCHAR(20) REFERENCES Employee(EmployeeNo),
 *     RollOffDate DATE,
 *     RollOffReasonID INT,
 *     RollOffRemarksID INT,
 *     RollOff INT,
 *     ServiceLineID INT,
 *     BaseLocationID INT,
 *     EmployeeSourceID INT,
 *     RollOffIntimationMail NVARCHAR(500),
 *     RollOffNotificationMail NVARCHAR(500),
 *     NWAccessDisabled NVARCHAR(100),
 *     ODCAccessDisabled NVARCHAR(100),
 *     RollOffDocPath NVARCHAR(500),
 *     Sl_No NVARCHAR(20),
 *     EnteredBy NVARCHAR(20),
 *     EnteredDate DATETIME DEFAULT GETDATE()
 * )
 * 
 * -- TeamMovement table
 * CREATE TABLE TeamMovement (
 *     MovementID INT PRIMARY KEY IDENTITY,
 *     EmployeeNo NVARCHAR(20) REFERENCES Employee(EmployeeNo),
 *     CUserID NVARCHAR(20),
 *     EmployeeName NVARCHAR(100),
 *     FromServiceLineID INT,
 *     ToServiceLineID INT,
 *     FromBaseLocationID INT,
 *     ToBaseLocationID INT,
 *     FromOrganizationID INT,
 *     ToOrganizationID INT,
 *     FromDate DATE,
 *     BillStartDate DATE,
 *     EnteredBy NVARCHAR(20),
 *     EnteredDate DATETIME DEFAULT GETDATE()
 * )
 * 
 * -- Certification table
 * CREATE TABLE Certification (
 *     CertificationID INT PRIMARY KEY IDENTITY,
 *     EmployeeNo NVARCHAR(20) REFERENCES Employee(EmployeeNo),
 *     CertificationAuthority NVARCHAR(100),
 *     CertificationTitle NVARCHAR(200),
 *     CertificationType NVARCHAR(100),
 *     CertificationDate DATE,
 *     Status NVARCHAR(20) DEFAULT 'Active',
 *     EnteredBy NVARCHAR(20),
 *     EnteredDate DATETIME DEFAULT GETDATE()
 * )
 * 
 * -- Training table
 * CREATE TABLE Training (
 *     TrainingID INT PRIMARY KEY IDENTITY,
 *     EmployeeNo NVARCHAR(20) REFERENCES Employee(EmployeeNo),
 *     CourseName NVARCHAR(200),
 *     TrainingType NVARCHAR(100),
 *     Faculty NVARCHAR(100),
 *     StartDate DATE,
 *     EndDate DATE,
 *     TotalDuration NVARCHAR(50),
 *     IsImparted BIT DEFAULT 0,
 *     Remarks NVARCHAR(500),
 *     EnteredBy NVARCHAR(20),
 *     EnteredDate DATETIME DEFAULT GETDATE()
 * )
 * 
 * 
 * ═══════════════════════════════════════════════════════════════════
 * 7. DJANGO URLS.PY (Complete)
 * ═══════════════════════════════════════════════════════════════════
 * 
 * from django.urls import path
 * from . import views
 * 
 * urlpatterns = [
 *     # Lookup
 *     path('fetch-lookup-values-no-input', views.fetch_lookup_values_no_input),
 *     
 *     # Employee
 *     path('employee-verify/<str:employee_id>', views.employee_verify),
 *     path('employee-search', views.employee_search),
 *     
 *     # Roll On
 *     path('RollOn/<str:employee_id>', views.get_rollon),
 *     path('insert_rollon_details', views.insert_rollon_details),
 *     
 *     # Roll Off
 *     path('RollOff/<str:employee_id>', views.get_rolloff),
 *     path('insert_rolloff_details', views.insert_rolloff_details),
 *     
 *     # Team Movement
 *     path('TeamMovement/<str:employee_id>', views.get_team_movement),
 *     path('TeamMovementHistory/<str:employee_id>', views.get_team_movement_history),
 *     path('insert_team_movement', views.insert_team_movement),
 *     
 *     # Reports
 *     path('reports/employee-details', views.report_employee_details),
 *     path('reports/rollon-rolloff', views.report_rollon_rolloff),
 *     path('reports/certifications', views.report_certifications),
 *     path('reports/training', views.report_training),
 *     path('reports/team-experience', views.report_team_experience),
 *     
 *     # Dashboard
 *     path('api/dashboard/stats', views.dashboard_stats),
 *     path('api/dashboard/team-distribution', views.dashboard_team_distribution),
 *     path('api/dashboard/trends', views.dashboard_trends),
 *     path('api/dashboard/recent-activities', views.dashboard_recent_activities),
 *     
 *     # Admin
 *     path('api/admin/lookup-values', views.admin_lookup_values),
 *     path('api/admin/lookup-values/<int:pk>', views.admin_lookup_value_detail),
 *     path('api/admin/employees', views.admin_employees),
 *     path('api/admin/employees/<str:employee_no>', views.admin_employee_update),
 * ]
 */

// This file is for reference only. No executable code.
export {}
