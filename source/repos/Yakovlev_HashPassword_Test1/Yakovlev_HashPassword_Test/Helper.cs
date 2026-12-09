using System;
using System.Collections.Generic;
using System.Linq;
using System.Data.Entity;
using Yakovlev_HashPassword_Test.Models;

namespace Yakovlev_HashPassword_Test
{
    internal class Helper
    {
        private static leasing_companyEntities _context;

        
        public Helper()
        {
            _context = GetContext();
        }

        public static leasing_companyEntities GetContext()
        {
            if (_context == null)
            {
                _context = new leasing_companyEntities();
            }
            return _context;
        }

        public Employee CreateEmployee(Employee employee)
        {
            _context.Employee.Add(employee);
            _context.SaveChanges();
            return employee;
        }

        public void CreateUser(User user)
        {
            _context.User.Add(user);
            _context.SaveChanges();
        }

        public User FindUserByLogin(string login)
        {
            return _context.User.FirstOrDefault(u => u.login == login);
        }
    }
}