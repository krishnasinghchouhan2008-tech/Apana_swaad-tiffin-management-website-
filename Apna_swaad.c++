#include <iostream>
#include <string>
using namespace std;

//================= Class 1 =================
class Customer
{
private:
    string name, mobile, address;
    int members, choice;

    // Index 1 to 31 for dates
    int cancelLunch[32] = {0};
    int cancelDinner[32] = {0};
    int sunday[32] = {0};

public:
    // Constructor
    Customer()
    {
        members = 0;
        choice = 0;
    }

    // Customer registration
    void registerCustomer()
    {
        cout << "\nEnter Name: ";
        getline(cin, name);

        // Mobile number validation
        while (true)
        {
            cout << "Enter Mobile Number: ";
            getline(cin, mobile);

            bool valid = (mobile.length() == 10);

            for (char digit : mobile)
            {
                if (digit < '0' || digit > '9')
                {
                    valid = false;
                    break;
                }
            }

            if (valid)
                break;

            cout << "Error! Mobile number must be exactly 10 digits.\n";
        }

        cout << "Enter Address: ";
        getline(cin, address);

        cout << "Enter Number of Members: ";
        cin >> members;

        cout << "\n1. Lunch Only";
        cout << "\n2. Dinner Only";
        cout << "\n3. Both Lunch and Dinner";
        cout << "\nEnter Choice: ";
        cin >> choice;

        cout << "\nCustomer Registered Successfully!\n";
    }

    string getMobile()
    {
        return mobile;
    }

    // Display customer details
    void display()
    {
        cout << "\nName: " << name;
        cout << "\nMobile: " << mobile;
        cout << "\nAddress: " << address;
        cout << "\nMembers: " << members;
        cout << "\nTiffin: ";

        if (choice == 1)
            cout << "Lunch Only";
        else if (choice == 2)
            cout << "Dinner Only";
        else
            cout << "Lunch + Dinner";

        cout << endl;
    }

    // UPDATED: Monthly bill with cancellation details
    void bill()
    {
        int rate;

        if (choice == 1 || choice == 2)
            rate = 70;
        else
            rate = 140;

        int monthly = rate * members * 31;
        int deduction = 0, extra = 0;
        bool found = false;

        cout << "\n========= APPNA SWAAD =========";
        cout << "\nCustomer: " << name;
        cout << "\nMembers: " << members;
        cout << "\nMonthly Charge: Rs. " << monthly;

        cout << "\n\n------ Cancellation Details ------\n";

        for (int i = 1; i <= 31; i++)
        {
            int dayDeduction = 0;

            if (cancelLunch[i] || cancelDinner[i])
            {
                found = true;

                cout << "Date: " << i << " | Cancelled: ";

                if (cancelLunch[i] && cancelDinner[i])
                {
                    cout << "Both Lunch and Dinner";
                    dayDeduction = 140 * members;
                }
                else if (cancelLunch[i])
                {
                    cout << "Lunch";
                    dayDeduction = 70 * members;
                }
                else
                {
                    cout << "Dinner";
                    dayDeduction = 70 * members;
                }

                cout << " | Deduction: Rs. " << dayDeduction << endl;

                deduction += dayDeduction;
            }

            extra += sunday[i] * 20 * members;
        }

        if (!found)
            cout << "No Tiffin Cancelled.\n";

        cout << "\n----------------------------------";
        cout << "\nMonthly Charge: Rs. " << monthly;
        cout << "\nMeal Cancellation: -Rs. " << deduction;
        cout << "\nSunday Special: +Rs. " << extra;
        cout << "\n----------------------------------";
        cout << "\nFinal Bill: Rs. " << monthly - deduction + extra;
        cout << "\n==================================\n";
    }

    // Cancel tiffin
    void cancelTiffin()
    {
        int day, ch;

        cout << "\nEnter Day (1-31): ";
        cin >> day;

        if (day < 1 || day > 31)
        {
            cout << "Invalid Day!\n";
            return;
        }

        cout << "\n1. Cancel Lunch";
        cout << "\n2. Cancel Dinner";
        cout << "\n3. Cancel Both";
        cout << "\nEnter Choice: ";
        cin >> ch;

        if ((choice == 1 && ch != 1) ||
            (choice == 2 && ch != 2) ||
            ch < 1 || ch > 3)
        {
            cout << "Invalid meal selection!\n";
        }
        else if ((ch == 1 && cancelLunch[day]) ||
                 (ch == 2 && cancelDinner[day]) ||
                 (ch == 3 && (cancelLunch[day] ||
                              cancelDinner[day])))
        {
            cout << "Meal already cancelled!\n";
        }
        else
        {
            if (ch == 1 || ch == 3)
                cancelLunch[day] = 1;

            if (ch == 2 || ch == 3)
                cancelDinner[day] = 1;

            cout << "Tiffin Cancelled Successfully!\n";
        }
    }

    // Sunday special
    void addSunday()
    {
        int day;

        cout << "\nEnter Sunday Date (1-31): ";
        cin >> day;

        if (day < 1 || day > 31)
            cout << "Invalid Day!\n";
        else if (sunday[day] == 1)
            cout << "Sunday Special Already Added!\n";
        else
        {
            sunday[day] = 1;
            cout << "Sunday Special Added!\n";
        }
    }
};

//================= Class 2 =================
class TiffinManagement
{
private:
    Customer c[50];
    int count = 0;

public:
    // Add customer
    void addCustomer()
    {
        if (count == 50)
        {
            cout << "Customer Limit Full!\n";
            return;
        }

        c[count].registerCustomer();
        count++;
    }

    // Find customer
    int search()
    {
        string mobile;

        cout << "\nEnter Mobile Number: ";
        cin >> mobile;

        for (int i = 0; i < count; i++)
        {
            if (c[i].getMobile() == mobile)
                return i;
        }

        cout << "Customer Not Found!\n";
        return -1;
    }

    // Display all customers
    void displayAll()
    {
        if (count == 0)
            cout << "No Customers Found!\n";

        for (int i = 0; i < count; i++)
        {
            cout << "\nCustomer " << i + 1;
            c[i].display();
        }
    }

    void searchCustomer()
    {
        int i = search();

        if (i != -1)
            c[i].display();
    }

    void cancel()
    {
        int i = search();

        if (i != -1)
            c[i].cancelTiffin();
    }

    void sundaySpecial()
    {
        int i = search();

        if (i != -1)
            c[i].addSunday();
    }

    void generateBill()
    {
        int i = search();

        if (i != -1)
            c[i].bill();
    }
};

//================= Main Function =================
int main()
{
    TiffinManagement app;
    int ch;

    do
    {
        cout << "\n\n================================";
        cout << "\n          APPNA SWAAD";
        cout << "\n      TIFFIN MANAGEMENT";
        cout << "\n================================";

        cout << "\n1. Register Customer";
        cout << "\n2. Display All Customers";
        cout << "\n3. Search Customer";
        cout << "\n4. Cancel Tiffin";
        cout << "\n5. Sunday Special";
        cout << "\n6. Generate Monthly Bill";
        cout << "\n7. Exit";

        cout << "\n\nEnter Your Choice: ";
        cin >> ch;
        cin.ignore();

        switch (ch)
        {
            case 1:
                app.addCustomer();
                break;

            case 2:
                app.displayAll();
                break;

            case 3:
                app.searchCustomer();
                break;

            case 4:
                app.cancel();
                break;

            case 5:
                app.sundaySpecial();
                break;

            case 6:
                app.generateBill();
                break;

            case 7:
                cout << "\nThank You for Using APPNA SWAAD!";
                break;

            default:
                cout << "\nInvalid Choice!";
        }

    } while (ch != 7);

    return 0;
}