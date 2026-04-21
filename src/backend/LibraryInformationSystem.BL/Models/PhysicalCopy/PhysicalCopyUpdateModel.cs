using LibraryInformationSystem.Common.Enums;

namespace LibraryInformationSystem.BL.Models.PhysicalCopy;

public class PhysicalCopyUpdateModel
{
    public Guid Id { get; set; }
    public PhysicalCopyState State { get; set; }
}
