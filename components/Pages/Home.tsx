"use client";

import Categories from "./HomeSections/Categories";
import Events from "./HomeSections/Events";
import FeaturedProduct from "./HomeSections/FeaturedProduct";
import Hero from "./HomeSections/Hero";
import NewsLetter from "./HomeSections/NewsLetter";
import RecentlyViewed from "./HomeSections/RecentlyViewed";
import Sponsored from "./HomeSections/Sponsored";
import TopSeller from "./HomeSections/TopSeller";



const Home = () => (
  <div>
    <Hero />
    <Events />
    <Categories />
    <TopSeller />
    <FeaturedProduct />
    <RecentlyViewed />
    <Sponsored />
    <NewsLetter />
  </div>
);

export default Home;
