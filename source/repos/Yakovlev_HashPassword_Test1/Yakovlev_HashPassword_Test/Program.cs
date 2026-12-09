using System;
using HashPasswords;
using Yakovlev_HashPassword_Test.Models;

namespace Yakovlev_HashPassword_Test
{
    /// <summary>
    /// Точка входа в консольное приложение регистрации пользователя
    /// </summary>
    class Program
    {
        static void Main(string[] args)
        {
            Console.OutputEncoding = System.Text.Encoding.UTF8;
            Helper helper = new Helper();

            Console.WriteLine("Создание новой учетной записи для пользователя\n");

            // Ввод данных сотрудника
            Console.Write("Введите имя пользователя: ");
            string firstName = Console.ReadLine();

            Console.Write("Введите фамилию пользователя: ");
            string lastName = Console.ReadLine();

            Console.Write("Введите отчество (или нажмите Enter): ");
            string middleName = Console.ReadLine();
            if (string.IsNullOrWhiteSpace(middleName))
            {
                middleName = null;
            }

            Console.Write("Введите логин пользователя: ");
            string login = Console.ReadLine();

            Console.Write("Введите пароль пользователя: ");
            string password = Console.ReadLine();

            // Хеширование пароля через библиотеку HashPasswords
            string hashedPassword = Hash.GetHashPassword(password);
            Console.WriteLine($"Хешированный пароль пользователя: {hashedPassword}");

            // Проверка: существует ли уже пользователь с таким логином
            User existingUser = helper.FindUserByLogin(login);
            if (existingUser != null)
            {
                Console.WriteLine("Пользователь с таким логином уже существует!");
                Console.WriteLine("\nНажмите любую клавишу для выхода...");
                Console.ReadKey();
                return;
            }

            try
            {
                // ШАГ 1: Создаём запись в Employee (имя и фамилия хранятся здесь!)
                Employee newEmployee = new Employee
                {
                    first_name = firstName,
                    last_name = lastName,
                    middle_name = middleName,
                    hire_date = DateTime.Now
                };

                // Сохраняем, чтобы получить автоматически сгенерированный id_employee
                newEmployee = helper.CreateEmployee(newEmployee);
                Console.WriteLine($"Сотрудник создан, id_employee = {newEmployee.id_employee}");

                // ШАГ 2: Создаём запись в User, связывая с Employee через id_employee
                User newUser = new User
                {
                    id_employee = newEmployee.id_employee,
                    login = login,
                    password_hash = hashedPassword,
                    role = "user",
                    created_at = DateTime.Now
                };

                helper.CreateUser(newUser);
                Console.WriteLine("Учетная запись добавлена");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Ошибка при сохранении в БД: {ex.Message}");
                if (ex.InnerException != null)
                {
                    Console.WriteLine($"Детали: {ex.InnerException.Message}");
                }
            }

            Console.WriteLine("\nНажмите любую клавишу для выхода...");
            Console.ReadKey();
        }
    }
}