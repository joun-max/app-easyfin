'use client';
import { Grid } from '@mui/material';
import Image from 'next/image';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, EffectFade } from 'swiper/modules';
import 'swiper/css/effect-fade';

// Swiper styles
import 'swiper/css';
import 'swiper/css/pagination';

import AuthBannerOne from '@/images/AuthBannerOne.jpg';
import AuthBannerTwo from '@/images/AuthBannerTwo.jpg';
import AuthBannerThree from '@/images/AuthBannerThree.jpg';
import AuthBannerFour from '@/images/AuthBannerFour.jpg';

const images = [AuthBannerOne, AuthBannerTwo, AuthBannerThree, AuthBannerFour];

export default function BannerSlider() {
  return (
    <Grid item xs={12} md={6} sx={{ display: { xs: 'none', md: 'block' } }}>
      <Swiper
        modules={[Autoplay, EffectFade]}
        autoplay={{ delay: 7000, disableOnInteraction: false }}
        loop
        slidesPerView={1}
        effect="fade"
        speed={800}
        style={{ borderRadius: '8px', height: '600px' }}>
        {images.map((img, index) => (
          <SwiperSlide key={`${index}_slider`}>
            <Image
              src={img}
              alt={`banner-${index}`}
              width={500}
              height={600}
              style={{
                width: '100%',
                borderRadius: '8px',
                objectFit: 'cover'
              }}
            />
          </SwiperSlide>
        ))}
      </Swiper>
    </Grid>
  );
}
