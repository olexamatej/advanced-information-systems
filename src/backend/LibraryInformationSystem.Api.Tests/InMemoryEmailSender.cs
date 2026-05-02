using System.Collections.Concurrent;
using LibraryInformationSystem.Infrastructure.Services.Interfaces;

namespace LibraryInformationSystem.Api.Tests;

public sealed class InMemoryEmailSender : IEmailSender
{
    private readonly ConcurrentQueue<PasswordResetEmailMessage> _messages = new();

    public PasswordResetEmailMessage? LastMessage => _messages.ToArray().LastOrDefault();

    public Task SendPasswordResetEmailAsync(string recipientEmail, string recipientName, string resetUrl)
    {
        _messages.Enqueue(new PasswordResetEmailMessage(recipientEmail, recipientName, resetUrl));
        return Task.CompletedTask;
    }

    public void Clear()
    {
        while (_messages.TryDequeue(out _))
        {
        }
    }
}

public sealed record PasswordResetEmailMessage(
    string RecipientEmail,
    string RecipientName,
    string ResetUrl);
