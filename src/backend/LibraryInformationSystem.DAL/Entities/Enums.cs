namespace LibraryInformationSystem.DAL.Entities.Enums;

public enum Genre
{
    Fiction,
    NonFiction,
    Science,
    History,
    Biography,
    Fantasy,
    Romance,
    Thriller,
    Horror,
    Poetry
}

public enum PhysicalCopyState
{
    Available,
    Borrowed,
    Reserved,
    Lost,
    Damaged
}

public enum ReservationState
{
    Active,
    Fulfilled,
    Cancelled,
    Expired
}

public enum BorrowState
{
    Active,
    Returned,
    Overdue,
    Lost
}

public enum ReturnState
{
    NotReturned,
    ReturnedOnTime,
    ReturnedLate,
    ReturnedDamaged
}

public enum FineType
{
    LateFee,
    DamageFee,
    LostItem,
    Other
}
