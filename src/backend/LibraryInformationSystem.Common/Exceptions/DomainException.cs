namespace LibraryInformationSystem.Common.Exceptions;

public class DomainException : Exception
{
    public IReadOnlyList<string> Errors { get; }

    public DomainException(string message) : base(message)
    {
        Errors = [message];
    }

    public DomainException(IEnumerable<string> errors) : base(string.Join("; ", errors))
    {
        Errors = errors.ToList().AsReadOnly();
    }
}
