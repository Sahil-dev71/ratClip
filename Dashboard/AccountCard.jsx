'use client'
import React from 'react'
const classname = "bg-gray-400 text-xl text-black m-8 flex-col justify-center align-middle items-center";
function AccountCard({account, className = classname}) {
  return (
    <div className={className}>
        {/**
         * this section is for user-data display
         */}
      <div htmlFor="user-data">
            <div id='profile-picture' className='flex grid-rows-2 p-4'>
                <p>Profile Picture : </p>
                <img src={account.profile_picture} alt={account.profile_picture} className=''/>
            </div>
            <div id="username" className='flex grid-rows-2'>
              <p>Username : </p>
                <h4>{account.username}</h4>
            </div>
      </div>

      {/**
       * this section is for media upload query
       */}
      <div htmlFor="media-upload">
            <button className='rounded-3xl border-2 border-black bg-gray-500 text-white'>+</button>
      </div>
    </div>
  )
}

export default AccountCard
