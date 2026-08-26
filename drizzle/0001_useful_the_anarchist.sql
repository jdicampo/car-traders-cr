CREATE TABLE `appointments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`workshopId` int NOT NULL,
	`listingId` int,
	`customerId` int NOT NULL,
	`appointmentAt` timestamp NOT NULL,
	`status` enum('solicitada','confirmada','reprogramada','cancelada') NOT NULL DEFAULT 'solicitada',
	`notes` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `appointments_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `creditApplications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`listingId` int,
	`fullName` varchar(180) NOT NULL,
	`idNumber` varchar(32) NOT NULL,
	`phone` varchar(24) NOT NULL,
	`email` varchar(320) NOT NULL,
	`employmentType` enum('asalariado','independiente','pensionado') NOT NULL,
	`employer` varchar(180) NOT NULL,
	`monthlyIncome` int NOT NULL,
	`requestedAmount` int NOT NULL,
	`termMonths` int NOT NULL,
	`consentCreditCheck` boolean NOT NULL,
	`sugefAuthorizationUrl` varchar(512),
	`idCardUrl` varchar(512),
	`incomeProofUrl` varchar(512),
	`status` enum('borrador','en_revision','documentacion_pendiente','enviado_a_entidad') NOT NULL DEFAULT 'en_revision',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `creditApplications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `inspectionReports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`listingId` int,
	`ownerId` int NOT NULL,
	`vehicleLabel` varchar(160) NOT NULL,
	`vin` varchar(32) NOT NULL,
	`plate` varchar(16) NOT NULL,
	`odometer` int NOT NULL,
	`inspectionDate` timestamp NOT NULL,
	`mechanicName` varchar(160) NOT NULL,
	`overallStatus` enum('aprobado','requiere_atencion','no_recomendado') NOT NULL,
	`checklist` json NOT NULL,
	`notes` text NOT NULL,
	`imageUrls` json NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `inspectionReports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`recipientUserId` int NOT NULL,
	`type` enum('cita','inspeccion','credito','promocion') NOT NULL,
	`title` varchar(180) NOT NULL,
	`content` text NOT NULL,
	`readAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `notifications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `promotionOrders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`vehicleId` int NOT NULL,
	`userId` int NOT NULL,
	`amountUsd` int NOT NULL DEFAULT 50,
	`paymentProvider` varchar(32) NOT NULL DEFAULT 'paypal',
	`providerOrderId` varchar(128),
	`status` enum('pendiente','pagado','cancelado','fallido') NOT NULL DEFAULT 'pendiente',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `promotionOrders_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `vehicles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerId` int NOT NULL,
	`make` varchar(64) NOT NULL,
	`model` varchar(80) NOT NULL,
	`year` int NOT NULL,
	`mileage` int NOT NULL,
	`color` varchar(32) NOT NULL,
	`fuel` enum('gasolina','diesel','hibrido','electrico') NOT NULL,
	`transmission` enum('automatica','manual') NOT NULL,
	`bodyType` varchar(40) NOT NULL,
	`location` varchar(120) NOT NULL,
	`priceCrc` int NOT NULL,
	`description` text NOT NULL,
	`imageUrls` json NOT NULL,
	`status` enum('borrador','publicado','vendido') NOT NULL DEFAULT 'borrador',
	`isFeatured` boolean NOT NULL DEFAULT false,
	`featuredUntil` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `vehicles_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `workshopAvailability` (
	`id` int AUTO_INCREMENT NOT NULL,
	`workshopId` int NOT NULL,
	`weekday` int NOT NULL,
	`startTime` varchar(5) NOT NULL,
	`endTime` varchar(5) NOT NULL,
	`isEnabled` boolean NOT NULL DEFAULT true,
	CONSTRAINT `workshopAvailability_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `workshops` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerId` int NOT NULL,
	`workshopName` varchar(160) NOT NULL,
	`contactName` varchar(160) NOT NULL,
	`phone` varchar(24) NOT NULL,
	`email` varchar(320) NOT NULL,
	`location` varchar(300) NOT NULL,
	`latitude` varchar(32) NOT NULL,
	`longitude` varchar(32) NOT NULL,
	`photoUrl` varchar(512),
	`description` text NOT NULL,
	`appointmentEnabled` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `workshops_id` PRIMARY KEY(`id`)
);
