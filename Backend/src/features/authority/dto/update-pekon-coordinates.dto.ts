import { IsNumber, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class UpdatePekonCoordinatesDto {
  @Type(() => Number)
  @IsNumber({}, { message: 'Latitude harus berupa angka desimal yang valid.' })
  @Min(-6.0, {
    message: 'Latitude berada di luar batas geografis wilayah Provinsi Lampung.',
  })
  @Max(-4.5, {
    message: 'Latitude berada di luar batas geografis wilayah Provinsi Lampung.',
  })
  latitude: number;

  @Type(() => Number)
  @IsNumber({}, { message: 'Longitude harus berupa angka desimal yang valid.' })
  @Min(104.0, {
    message: 'Longitude berada di luar batas geografis wilayah Provinsi Lampung.',
  })
  @Max(105.8, {
    message: 'Longitude berada di luar batas geografis wilayah Provinsi Lampung.',
  })
  longitude: number;
}
