import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';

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

  @IsOptional()
  @IsString()
  year?: string;
}

export class LanguageEntryDto {
  @IsString()
  language!: string;

  @IsOptional()
  @IsString()
  proficiency?: string;
}

export class CourseEntryDto {
  @IsString()
  name!: string;

  @IsOptional()
  @IsString()
  issuer?: string;

  @IsOptional()
  @IsString()
  year?: string;
}

export class AtsCheckDto {
  @IsString()
  rule!: string;

  @IsBoolean()
  passed!: boolean;

  @IsOptional()
  @IsString()
  detail?: string;
}

export class AtsReportDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AtsCheckDto)
  checks!: AtsCheckDto[];

  @IsArray()
  @IsString({ each: true })
  flaggedIssues!: string[];

  @IsArray()
  @IsString({ each: true })
  matchedKeywords!: string[];
}

export class MarketTrendsDto {
  @IsArray()
  @IsString({ each: true })
  keywords!: string[];

  @IsOptional()
  @IsString()
  summary?: string;

  @IsBoolean()
  searchPerformed!: boolean;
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

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => LanguageEntryDto)
  languages?: LanguageEntryDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CourseEntryDto)
  courses?: CourseEntryDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => AtsReportDto)
  atsReport?: AtsReportDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => MarketTrendsDto)
  marketTrends?: MarketTrendsDto;
}
