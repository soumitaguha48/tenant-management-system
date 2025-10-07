# High Level Idea of the Project

- The UI focuses on providing administration UI for Tenants,Users, roles, keys and keys scopes as well.
- API key management with clear role-based access for SuperAdmin, Admin, and User.
- Both streams integrate tightly through secure authentication, role-based permissions, and audit logging.
- Phase 1 delivers a secure multi-tenant platform with role-based UI, API key management, and validated AI services.
- The frontend and backend are aligned via well-defined contracts, ensuring secure, isolated tenant operations and extensible AI endpoints.



Development Plan – Phase 1

Phase 1: UI Development

Task 1: SuperAdmin (Tenant-scope management)
1.1 Create UI screens where SuperAdmin can view a list of tenants, add new tenants, and edit existing tenant details.
1.2 Implement backend routes with Drizzle ORM to handle tenant CRUD operations (create, update, delete, List).
1.3 Add functionality for SuperAdmin to assign and update which services are accessible for each tenant.
1.4 SuperAdmin can define the scope the tenant can have.

Task 2: Admin (Tenant Admin)
2.1 Provide UI and backend functionality to add new users under a tenant with basic details (name, email, role).
2.2 Allow Admins and SuperAdmin to assign roles (Admin/User) to users during creation or update.
2.3 Enable SuperAdmin to view all users across tenants, while Admins can only view users in their own tenant.
2.4 Support update actions like changing user roles, editing user information, and deleting users when required

Task 3: User (API-Key Management)
3.1 Design UI components to create, list, update, and delete keys for each tenant.
3.2 Build backend APIs with Drizzle ORM to perform CRUD operations on keys and link them to tenants.
3.3 Ensure that keys are restricted to the correct tenant scope so they cannot be used outside their assigned tenant.
3.4 Add NDA acceptance while API key creation for the user; if denied disable the API key creation

Task 4: App Navigation
4.1 Build a role-based navigation menu where SuperAdmin, Admin, and Users see only their allowed sections.
4.2 Implement secure login and logout with session handling, showing a user avatar and basic profile info.
4.3 Show the current tenant in the menu for admins/Users.


