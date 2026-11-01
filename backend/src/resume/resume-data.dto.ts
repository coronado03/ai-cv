import { Type } from 'class-transformer';
import { IsArray, IsOptional, IsString, ValidateNested } from 'class-validator';

export class ContactInfoDto {
  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  linkedin?: string;

  @IsOptional()
  @IsString()
  github?: string;

  @IsOptional()
  @IsString()
  location?: string;
}

export class ExperienceEntryDto {
  @IsString()
  title!: string;

  @IsString()
  company!: string;

  @IsString()
  period!: string;

  @IsArray()
  @IsString({ each: true })
  bullets!: string[];
}

export class EducationEntryDto {
  @IsString()
  degree!: string;

  @IsString()
  institution!: string;

  @IsString()
  year!: string;
}

export class ResumeDataDto {
  @IsString()
  name!: string;

  @ValidateNested()
  @Type(() => ContactInfoDto)
  contact!: ContactInfoDto;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExperienceEntryDto)
  experience!: ExperienceEntryDto[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EducationEntryDto)
  education!: EducationEntryDto[];

  @IsArray()
  @IsString({ each: true })
  skills!: string[];
}
