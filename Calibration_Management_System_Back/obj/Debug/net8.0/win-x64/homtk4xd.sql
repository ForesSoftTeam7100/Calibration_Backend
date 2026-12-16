IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
GO

CREATE TABLE [CalibrationPlans] (
    [CalibrationPlanId] int NOT NULL IDENTITY,
    [IdCode] nvarchar(50) NOT NULL,
    [PlantCode] nvarchar(20) NOT NULL,
    [SrNo] nvarchar(30) NOT NULL,
    [CalibrationDate] date NOT NULL,
    [CalibrationType] nvarchar(30) NOT NULL,
    [CalibrationAgency] nvarchar(200) NOT NULL,
    [CertificateNo] nvarchar(100) NOT NULL,
    [CalibrationResult] nvarchar(20) NOT NULL,
    [CalibrationCost] decimal(18,2) NOT NULL,
    [NextDueDate] date NOT NULL,
    [Remarks] nvarchar(500) NULL,
    [CertificatePath] nvarchar(500) NOT NULL,
    [CreatedAt] date NOT NULL,
    CONSTRAINT [PK_CalibrationPlans] PRIMARY KEY ([CalibrationPlanId])
);
GO

CREATE TABLE [Instruments] (
    [IdCode] nvarchar(50) NOT NULL,
    [PlantCode] nvarchar(20) NOT NULL,
    [SrNo] nvarchar(30) NOT NULL,
    [InstrumentType] nvarchar(50) NOT NULL,
    [Description] nvarchar(200) NOT NULL,
    [Make] nvarchar(150) NULL,
    [ModelNo] nvarchar(150) NULL,
    [SerialNo] nvarchar(max) NULL,
    [Range] nvarchar(100) NULL,
    [LeastCount] nvarchar(100) NULL,
    [Unit] nvarchar(50) NULL,
    [Quantity] int NULL,
    [Department] nvarchar(150) NULL,
    [Location] nvarchar(150) NULL,
    [ProcessRange] nvarchar(100) NULL,
    [ProcessTolerance] nvarchar(100) NULL,
    [AcceptanceCriteria] nvarchar(200) NULL,
    [CalibrationFrequency] nvarchar(50) NULL,
    [ReferenceStandard] nvarchar(150) NULL,
    [Remarks] nvarchar(250) NULL,
    [OldIDCode] nvarchar(50) NULL,
    [CreatedAt] date NOT NULL DEFAULT (CAST(GETDATE() AS date)),
    CONSTRAINT [PK_Instruments] PRIMARY KEY ([IdCode])
);
GO

CREATE TABLE [InstrumentScrap] (
    [IdCode] nvarchar(50) NOT NULL,
    [OldIDCode] nvarchar(50) NULL,
    [PlantCode] nvarchar(20) NOT NULL,
    [SrNo] nvarchar(30) NOT NULL,
    [InstrumentType] nvarchar(50) NOT NULL,
    [Description] nvarchar(200) NOT NULL,
    [Make] nvarchar(150) NULL,
    [ModelNo] nvarchar(150) NULL,
    [SerialNo] nvarchar(max) NULL,
    [Range] nvarchar(100) NULL,
    [LeastCount] nvarchar(100) NULL,
    [Unit] nvarchar(50) NULL,
    [Quantity] int NULL,
    [Department] nvarchar(150) NULL,
    [Location] nvarchar(150) NULL,
    [ProcessRange] nvarchar(100) NULL,
    [ProcessTolerance] nvarchar(100) NULL,
    [AcceptanceCriteria] nvarchar(200) NULL,
    [CalibrationFrequency] nvarchar(50) NULL,
    [ReferenceStandard] nvarchar(150) NULL,
    [Remarks] nvarchar(250) NULL,
    [CreatedAt] date NOT NULL,
    [ScrappedAt] datetime2 NOT NULL,
    [ScrappedBy] nvarchar(150) NULL,
    [ScrapReason] nvarchar(500) NULL,
    CONSTRAINT [PK_InstrumentScrap] PRIMARY KEY ([IdCode])
);
GO

CREATE TABLE [Master] (
    [Id] int NOT NULL IDENTITY,
    [InstrumentType] nvarchar(150) NULL,
    [Location] nvarchar(150) NULL,
    [Department] nvarchar(150) NULL,
    [Description] nvarchar(100) NULL,
    [IsActive] bit NOT NULL,
    CONSTRAINT [PK_Master] PRIMARY KEY ([Id])
);
GO

CREATE INDEX [IX_CalibrationPlans_IdCode] ON [CalibrationPlans] ([IdCode]);
GO

CREATE INDEX [IX_Instruments_OldIDCode] ON [Instruments] ([OldIDCode]);
GO

CREATE UNIQUE INDEX [UX_Instruments_PlantCode_SrNo] ON [Instruments] ([PlantCode], [SrNo]);
GO

CREATE INDEX [IX_InstrumentScrap_OldIDCode] ON [InstrumentScrap] ([OldIDCode]);
GO

CREATE UNIQUE INDEX [UX_InstrumentScrap_PlantCode_SrNo] ON [InstrumentScrap] ([PlantCode], [SrNo]);
GO

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20261211100503_FirstMigration', N'8.0.22');
GO

COMMIT;
GO

