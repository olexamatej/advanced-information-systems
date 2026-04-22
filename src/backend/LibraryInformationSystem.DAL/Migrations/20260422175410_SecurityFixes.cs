using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace LibraryInformationSystem.DAL.Migrations
{
    /// <inheritdoc />
    public partial class SecurityFixes : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Titles_Files_CoverImageId",
                table: "Titles");

            migrationBuilder.AlterColumn<DateTime>(
                name: "PayDate",
                table: "Fines",
                type: "timestamp with time zone",
                nullable: true,
                oldClrType: typeof(DateTime),
                oldType: "timestamp with time zone");

            migrationBuilder.AddForeignKey(
                name: "FK_Titles_Files_CoverImageId",
                table: "Titles",
                column: "CoverImageId",
                principalTable: "Files",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Titles_Files_CoverImageId",
                table: "Titles");

            migrationBuilder.AlterColumn<DateTime>(
                name: "PayDate",
                table: "Fines",
                type: "timestamp with time zone",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified),
                oldClrType: typeof(DateTime),
                oldType: "timestamp with time zone",
                oldNullable: true);

            migrationBuilder.AddForeignKey(
                name: "FK_Titles_Files_CoverImageId",
                table: "Titles",
                column: "CoverImageId",
                principalTable: "Files",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }
    }
}
