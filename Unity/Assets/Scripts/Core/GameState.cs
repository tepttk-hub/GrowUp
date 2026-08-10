using System;
using System.Collections.Generic;

namespace GrowUp.Core
{
    [Serializable]
    public class AttributesState
    {
        public int health = 100;
        public int intelligence = 50;
        public int happiness = 70;
        public int appearance = 50;
        public int energy = 100;
        public int reputation = 50;
        public int discipline = 50;
        public int luck = 50;
    }

    [Serializable]
    public class RelationshipState
    {
        public bool isMarried = false;
        public string spouseName = null;
        public int childrenCount = 0;
    }

    [Serializable]
    public class BirthDate
    {
        public int year = 2000;
        public int month = 1;
        public int day = 1;
    }

    [Serializable]
    public struct ExactAgeResult
    {
        public int years;
        public int months;
        public int days;
        public int currentYear;

        public override string ToString()
        {
            return $"Ano: {currentYear} | Idade: {years} anos, {months} meses e {days} dias";
        }

        public string ToEnglishString()
        {
            return $"Year: {currentYear} | Age: {years} years, {months} months, and {days} days";
        }
    }

    [Serializable]
    public class GameState
    {
        public string playerName = "Arthur";
        public string playerSurname = "Silva";
        public string gender = "male";
        public int ageYears = 0;
        public int year = 2000;
        public int day = 1;

        public BirthDate birthDate = new BirthDate();

        public string currentEra = "ModernAge";
        public string birthRegion = "Brasil";
        public string ethnicOrigin = "Brasileiros";
        public string nationality = "Brasil";

        public bool isAlive = true;
        public string job = "Nenhum";
        public int money = 100;
        public int jobSalary = 0;

        public AttributesState attributes = new AttributesState();
        public RelationshipState relationship = new RelationshipState();

        public bool isWW2Mode = false;
        public string ww2CountryId = null;
        public bool ww2Completed = false;

        public bool isHistorical = false;
        public string figureId = null;
    }
}
